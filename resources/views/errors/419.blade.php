@extends('errors.layout')

@section('title', 'Page expired')
@section('code', '419')
@section('heading', 'This page timed out')
@section('message', 'It was open for a while, so for your security we didn’t send it. Go back, refresh the page and try again — sorry for the extra step.')

@section('actions')
  <a class="btn btn-primary" href="javascript:history.back()">Go back</a>
  <a class="btn btn-ghost" href="/">Go to the homepage</a>
@endsection
