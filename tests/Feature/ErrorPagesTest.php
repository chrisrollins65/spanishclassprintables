<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Route;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

/**
 * Error pages in the site's own clothes, with a way back, instead of
 * Laravel's bare grey code.
 */
class ErrorPagesTest extends TestCase
{
    use RefreshDatabase;

    /** /contact used to answer a typed-in visit with a 405, since only the form's POST existed. */
    public function test_visiting_contact_goes_to_the_form(): void
    {
        $this->get('/contact')->assertRedirect('/#contact');
    }

    public function test_a_missing_page_is_branded(): void
    {
        $this->get('/no-such-page')
            ->assertNotFound()
            ->assertSee('We can’t find that page', false)
            ->assertSee('Spanish Class Printables')
            ->assertSee(route('contact'), false);
    }

    /** A code without its own page falls back to 4xx, which still shows the code. */
    public function test_an_unlisted_client_error_uses_the_fallback(): void
    {
        $this->put('/pricing')
            ->assertStatus(405)
            ->assertSee('405')
            ->assertSee('That didn’t work', false);
    }

    /** @return array<string, array{int, string}> */
    public static function abortedCodes(): array
    {
        return [
            '401' => [401, 'Please log in first'],
            '403' => [403, 'This page isn’t open to you'],
            '419' => [419, 'This page timed out'],
            '429' => [429, 'Slow down a little'],
            '500' => [500, 'Something went wrong on our side'],
            '502' => [502, 'Something went wrong on our side'],
            '503' => [503, 'We’ll be right back'],
        ];
    }

    #[DataProvider('abortedCodes')]
    public function test_each_error_has_its_own_page(int $code, string $heading): void
    {
        Route::get('/_test/abort', fn () => abort($code));

        $this->get('/_test/abort')
            ->assertStatus($code)
            ->assertSee($heading, false)
            ->assertSee('Spanish Class Printables');
    }
}
