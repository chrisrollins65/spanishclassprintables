<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Notification;
use Illuminate\Testing\TestResponse;
use Tests\TestCase;

/**
 * BlockAccountFormBots: sign-up and forgot-password refuse what only a script
 * sends, and still let a teacher through.
 */
class AccountFormBotsTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Notification::fake();
        config(['services.turnstile.site_key' => null, 'services.turnstile.secret_key' => null]);
    }

    public function test_both_forms_carry_the_hidden_fields(): void
    {
        foreach (['/register', '/forgot-password'] as $page) {
            $this->get($page)->assertOk()
                ->assertSee('name="website"', false)
                ->assertSee('name="started"', false)
                ->assertDontSee('cf-turnstile');
        }
    }

    public function test_a_teacher_filling_the_form_in_gets_an_account(): void
    {
        $this->signUp()->assertRedirect('/my-games');

        Notification::assertSentTo(User::sole(), VerifyEmail::class);
    }

    public function test_a_filled_honeypot_creates_nothing(): void
    {
        $this->signUp(['website' => 'http://spam.example'])->assertSessionHasErrors('email');

        $this->assertNoAccount();
    }

    public function test_a_post_made_without_the_page_creates_nothing(): void
    {
        $this->signUp(['started' => null])->assertSessionHasErrors('email');
        $this->signUp(['started' => 'not-one-of-ours'])->assertSessionHasErrors('email');

        $this->assertNoAccount();
    }

    public function test_a_form_sent_faster_than_anyone_can_type_is_refused_and_can_be_resent(): void
    {
        $justNow = Crypt::encryptString((string) time());

        $this->signUp(['started' => $justNow])
            ->assertSessionHasErrors('email')
            ->assertSessionHasInput('started', $justNow);
        $this->assertNoAccount();

        // The resend carries the same token, which is old enough by then.
        $this->travel(5)->seconds();
        $this->signUp(['started' => $justNow])->assertRedirect('/my-games');
    }

    public function test_turnstile_must_pass_when_it_is_on(): void
    {
        config(['services.turnstile.site_key' => 'site-key', 'services.turnstile.secret_key' => 'secret']);
        Http::fake(['challenges.cloudflare.com/*' => Http::sequence()
            ->push(['success' => false])
            ->push(['success' => true])]);

        $this->get('/register')->assertSee('data-sitekey="site-key"', false);

        $this->signUp(['cf-turnstile-response' => 'bad'])->assertSessionHasErrors('turnstile');
        $this->assertNoAccount();

        $this->signUp(['cf-turnstile-response' => 'good'])->assertRedirect('/my-games');
    }

    public function test_a_teacher_still_gets_in_when_cloudflare_is_down(): void
    {
        config(['services.turnstile.site_key' => 'site-key', 'services.turnstile.secret_key' => 'secret']);
        Http::fake(['challenges.cloudflare.com/*' => Http::response('', 503)]);

        $this->signUp(['cf-turnstile-response' => 'token'])->assertRedirect('/my-games');
    }

    public function test_forgot_password_sends_nothing_to_a_bot(): void
    {
        $user = User::factory()->create();

        $this->from('/forgot-password')->post('/forgot-password', ['email' => $user->email, 'website' => 'x', 'started' => $this->started()])
            ->assertSessionHasErrors('email');
        $this->from('/forgot-password')->post('/forgot-password', ['email' => $user->email])
            ->assertSessionHasErrors('email');
        Notification::assertNothingSent();

        $this->from('/forgot-password')->post('/forgot-password', ['email' => $user->email, 'started' => $this->started()])
            ->assertSessionHasNoErrors();
        Notification::assertSentTo($user, ResetPassword::class);
    }

    /** @param  array<string, string|null>  $overrides */
    private function signUp(array $overrides = []): TestResponse
    {
        return $this->from('/register')->post('/register', array_filter([
            'name' => 'Ana Profe',
            'email' => 'ana@example.com',
            'password' => 'a long enough password',
            'password_confirmation' => 'a long enough password',
            'started' => $this->started(),
            ...$overrides,
        ], fn ($value) => $value !== null));
    }

    private function started(): string
    {
        return Crypt::encryptString((string) (time() - 30));
    }

    private function assertNoAccount(): void
    {
        $this->assertGuest();
        $this->assertSame(0, User::count());
    }
}
