@extends('errors.layout')

@section('title', 'Please log in')
@section('code', '401')
@section('heading', 'Please log in first')
@section('message', 'This page is only for teachers who are logged in.')

@section('actions')
  <a class="btn btn-primary" href="{{ route('login') }}">Log in</a>
  <a class="btn btn-ghost" href="/">Go to the homepage</a>
@endsection
