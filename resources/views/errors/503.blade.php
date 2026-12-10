@extends('errors.server-layout')

@section('title', 'Back soon')
@section('code', '503')
@section('heading', 'We’ll be right back')
@section('message', 'We’re making a quick update. Please try again in a few minutes.')

@section('actions')
  <a class="btn btn-primary" href="javascript:location.reload()">Try again</a>
@endsection
