<?php

namespace App\Http\Middleware;

use App\Support\HumanCheck;
use Closure;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Keeps scripts off the two account forms that mail whatever address is typed:
 * sign-up and forgot-password.
 *
 * ThrottleAccountMail caps each connection, but a bot that rotates addresses
 * never reaches the cap: ~100 junk accounts arrived that way over three weeks
 * (Nov–Dec 2026), each one a verification email from our domain to a stranger.
 * These are the contact form's checks, cheapest first:
 *
 * - the honeypot, a field no person can see;
 * - the `started` token every rendered form carries, so a post put together
 *   without the page, or sent faster than anyone can fill the form, is refused;
 * - Turnstile, when its keys are set.
 *
 * Every failure is an error the teacher can act on by trying again, because a
 * person can trip the timing or the captcha. If Cloudflare can't be reached the
 * form goes through: the outage says nothing about the visitor, and the other
 * layers still held.
 */
class BlockAccountFormBots
{
    /** @var list<string> */
    private const ROUTES = ['register.store', 'password.email'];

    /** Faster than this from page load to send, and nobody filled the form in. */
    public const MIN_SECONDS = 3;

    public function handle(Request $request, Closure $next): Response
    {
        if (! $request->isMethod('post') || ! $request->routeIs(...self::ROUTES)) {
            return $next($request);
        }

        if (filled($request->input('website'))) {
            return $this->refuse($request, 'email', 'Something went wrong. Please try again.');
        }

        $startedAt = HumanCheck::startedAt($request->input('started'));
        if ($startedAt === null) {
            return $this->refuse($request, 'email', 'This form didn’t load properly. Please reload the page and try again.');
        }

        if (now()->getTimestamp() - $startedAt < self::MIN_SECONDS) {
            return $this->refuse($request, 'email', 'That was quick! Please check the form and send it again.');
        }

        if (HumanCheck::turnstileEnabled() && HumanCheck::verifyTurnstile($request) === false) {
            return $this->refuse($request, 'turnstile', 'The security check didn’t finish. Please wait a moment for it, then try again.');
        }

        return $next($request);
    }

    /** Back to the form with what the teacher typed, apart from the password and the spent captcha. */
    private function refuse(Request $request, string $field, string $message): RedirectResponse
    {
        return back()
            ->withInput($request->only('name', 'email', 'started'))
            ->withErrors([$field => $message]);
    }
}
