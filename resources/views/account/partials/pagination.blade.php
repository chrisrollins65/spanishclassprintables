{{-- The site's pager (AppServiceProvider). Laravel's own is built for
     Tailwind, which these pages don't load, so its arrows drew full-size. --}}
@if ($paginator->hasPages())
  <nav class="pager" role="navigation" aria-label="Pages">
    @if ($paginator->onFirstPage())
      <span class="btn btn-ghost" aria-disabled="true">&larr; Previous</span>
    @else
      <a class="btn btn-ghost" href="{{ $paginator->previousPageUrl() }}" rel="prev">&larr; Previous</a>
    @endif

    <span class="pager-where">
      Page {{ $paginator->currentPage() }}@if (method_exists($paginator, 'lastPage')) of {{ $paginator->lastPage() }}@endif
    </span>

    @if ($paginator->hasMorePages())
      <a class="btn btn-ghost" href="{{ $paginator->nextPageUrl() }}" rel="next">Next &rarr;</a>
    @else
      <span class="btn btn-ghost" aria-disabled="true">Next &rarr;</span>
    @endif
  </nav>
@endif
