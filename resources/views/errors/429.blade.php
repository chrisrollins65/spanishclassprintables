@extends('errors.layout')

@section('title', 'Too many tries')
@section('code', '429')
@section('heading', 'Slow down a little')
@section('message', 'That was a lot of requests in a short time. Please wait a few minutes and try again.')
