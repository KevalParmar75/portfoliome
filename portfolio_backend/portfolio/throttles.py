import ipaddress
from rest_framework.throttling import AnonRateThrottle, SimpleRateThrottle


class RealIPMixin:
    """Resolve client IP from CF-Connecting-IP when valid, else DRF NUM_PROXIES."""

    def get_ident(self, request):
        cf_ip = request.META.get("HTTP_CF_CONNECTING_IP")
        if cf_ip:
            candidate = cf_ip.strip()
            try:
                return str(ipaddress.ip_address(candidate))
            except ValueError:
                pass
        return super().get_ident(request)


class RealIPAnonRateThrottle(RealIPMixin, AnonRateThrottle):
    """Global anonymous daily cap keyed by real client IP."""


class RealIPScopedThrottle(RealIPMixin, SimpleRateThrottle):
    """Base per-IP throttle for named scopes."""

    def get_cache_key(self, request, view):
        ident = self.get_ident(request)
        if not ident:
            return None
        return self.cache_format % {
            "scope": self.scope,
            "ident": ident,
        }


class GlobalCeilingThrottle(SimpleRateThrottle):
    """Shared global ceiling across all clients for expensive endpoints."""

    def get_cache_key(self, request, view):
        return self.cache_format % {
            "scope": self.scope,
            "ident": "global",
        }


class ChatThrottle(RealIPScopedThrottle):
    scope = "chat"


class GlobalChatThrottle(GlobalCeilingThrottle):
    scope = "global_chat"


class ExplainThrottle(RealIPScopedThrottle):
    scope = "explain"


class GlobalExplainThrottle(GlobalCeilingThrottle):
    scope = "global_explain"


class InquiryThrottle(RealIPScopedThrottle):
    scope = "inquire"


class GlobalInquiryThrottle(GlobalCeilingThrottle):
    scope = "global_inquire"


class AnalyticsThrottle(RealIPScopedThrottle):
    scope = "analytics"


class ViewIncrementThrottle(RealIPMixin, SimpleRateThrottle):
    scope = "view_increment"

    def get_cache_key(self, request, view):
        ident = self.get_ident(request)
        if not ident:
            return None
        slug = ""
        if getattr(request, "resolver_match", None):
            slug = request.resolver_match.kwargs.get("slug", "")
        return self.cache_format % {
            "scope": self.scope,
            "ident": f"{ident}:{slug}",
        }
