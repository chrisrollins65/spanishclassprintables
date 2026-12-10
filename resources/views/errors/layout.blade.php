{{-- Every error page: the site's own header and footer, a short plain answer,
     and a way on. Laravel picks errors/{code}, then errors/4xx or errors/5xx. --}}
@extends('pages.layout')

@push('styles')
  .error-card { max-width: 620px; margin: 0 auto; text-align: center; }
  .error-code { font: 700 clamp(3.2rem, 10vw, 5rem)/1 'Fredoka', sans-serif; color: var(--accent); letter-spacing: .02em; }
  .error-card h1 { margin-top: 12px; }
  .error-card p { color: var(--muted); font-size: 1.1rem; }
  .error-actions { display: flex; gap: 12px; flex-wrap: wrap; justify-content: center; margin-top: 26px; }
@endpush

@section('content')
<div class="card error-card">
  <div class="error-code" aria-hidden="true">@yield('code')</div>
  <h1>@yield('heading')</h1>
  <p>@yield('message')</p>
  <div class="error-actions">
    @section('actions')
      <a class="btn btn-primary" href="/">Go to the homepage</a>
      <a class="btn btn-ghost" href="{{ route('contact') }}">Contact us</a>
    @show
  </div>
</div>
@endsection
