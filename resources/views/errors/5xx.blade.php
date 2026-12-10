@extends('errors.server-layout')

@section('title', 'Something went wrong')
@section('code', $exception->getStatusCode())
@section('heading', 'Something went wrong on our side')
@section('message', 'It’s not you — please try again in a few minutes.')
