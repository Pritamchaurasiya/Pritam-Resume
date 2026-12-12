"""Versioned O(1) cache namespace utilities that work across LocMem and Redis."""

from __future__ import annotations

from collections.abc import Callable

from django.core.cache import cache


def get_namespace_version(namespace: str) -> int:
    key = f"ns_ver:{namespace}"
    version = cache.get(key)
    if version is None:
        cache.set(key, 1, timeout=None)
        return 1
    return int(version)


def bump_namespace_version(namespace: str) -> int:
    key = f"ns_ver:{namespace}"
    try:
        return int(cache.incr(key))
    except ValueError:
        cache.set(key, 2, timeout=None)
        return 2


def make_versioned_key(namespace: str, suffix: str) -> str:
    version = get_namespace_version(namespace)
    return f"{namespace}:v{version}:{suffix}"


def get_or_set_versioned[T](
    namespace: str,
    suffix: str,
    builder: Callable[[], T],
    timeout: int = 300,
) -> T:
    key = make_versioned_key(namespace, suffix)
    cached = cache.get(key)
    if cached is not None:
        return cached
    value = builder()
    cache.set(key, value, timeout=timeout)
    return value
