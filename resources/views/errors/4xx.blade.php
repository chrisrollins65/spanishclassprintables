@extends('errors.layout')

@section('title', 'Something went wrong')
@section('code', $exception->getStatusCode())
@section('heading', 'That didn’t work')
@section('message', 'We couldn’t do that. Try going back to the homepage — and if it keeps happening, tell us.')
