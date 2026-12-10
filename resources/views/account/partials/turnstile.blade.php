{{-- Cloudflare's check, only when its keys are set (BlockAccountFormBots). --}}
@if ($turnstile)
  <script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>
  <noscript><p class="error">Please turn on JavaScript to continue.</p></noscript>
  <div>
    <div class="cf-turnstile" data-sitekey="{{ config('services.turnstile.site_key') }}" data-theme="light"></div>
    @error('turnstile') <p class="error">{{ $message }}</p> @enderror
  </div>
@endif
