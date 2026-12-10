<?php

namespace App\Support;

use Illuminate\Contracts\Encryption\DecryptException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Http;
use Throwable;

/**
 * The checks a public form uses to tell a teacher from a script: when the form
 * was shown, and Cloudflare Turnstile.
 *
 * Shared by the contact form (ContactController) and the account forms that
 * mail whatever address is typed (BlockAccountFormBots). Each caller decides
 * what a failed check means for it.
 */
class HumanCheck
{
    private const TURNSTILE_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

    /** The form's hidden start time, encrypted so a bot can't backdate it. */
    public static function startedToken(): string
    {
        return Crypt::encryptString((string) now()->getTimestamp());
    }

    /** When a form carrying this token was shown, or null when the token isn't one of ours. */
    public static function startedAt(mixed $token): ?int
    {
        if (! is_string($token) || $token === '') {
            return null;
        }

        try {
            $time = Crypt::decryptString($token);
        } catch (DecryptException) {
            return null;
        }

        return ctype_digit($time) ? (int) $time : null;
    }

    /** Turnstile is on only when both keys are set, so dev and tests need neither. */
    public static function turnstileEnabled(): bool
    {
        return filled(config('services.turnstile.site_key'))
            && filled(config('services.turnstile.secret_key'));
    }

    /**
     * True when Cloudflare vouches for the visitor, false when it doesn't, and
     * null when Cloudflare couldn't be asked. The same call as Eat Well
     * Planner's TurnstileApiClient.
     */
    public static function verifyTurnstile(Request $request): ?bool
    {
        $token = $request->input('cf-turnstile-response');
        if (! is_string($token) || $token === '') {
            return false;
        }

        try {
            $response = Http::asForm()->timeout(10)->post(self::TURNSTILE_URL, [
                'secret' => config('services.turnstile.secret_key'),
                'response' => $token,
                'remoteip' => $request->ip(),
            ]);
        } catch (Throwable $e) {
            report($e);

            return null;
        }

        if (! $response->successful()) {
            return null;
        }

        return $response->json('success') === true;
    }
}
