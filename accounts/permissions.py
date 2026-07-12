from rest_framework import permissions

class IsAdminUserType(permissions.BasePermission):
    """
    Allows access only to Admin users.
    """
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.role == 'admin')


class IsFleetManager(permissions.BasePermission):
    """
    Allows access to Fleet Managers and Administrators.
    """
    def has_permission(self, request, view):
        return bool(
            request.user and 
            request.user.is_authenticated and 
            (request.user.role == 'fleet_manager' or request.user.role == 'admin')
        )


class IsDispatcher(permissions.BasePermission):
    """
    Allows access to Dispatchers and Administrators.
    """
    def has_permission(self, request, view):
        return bool(
            request.user and 
            request.user.is_authenticated and 
            (request.user.role == 'dispatcher' or request.user.role == 'admin')
        )


class IsSafetyOfficer(permissions.BasePermission):
    """
    Allows access to Safety Officers and Administrators.
    """
    def has_permission(self, request, view):
        return bool(
            request.user and 
            request.user.is_authenticated and 
            (request.user.role == 'safety_officer' or request.user.role == 'admin')
        )


class IsFinancialAnalyst(permissions.BasePermission):
    """
    Allows access to Financial Analysts and Administrators.
    """
    def has_permission(self, request, view):
        return bool(
            request.user and 
            request.user.is_authenticated and 
            (request.user.role == 'financial_analyst' or request.user.role == 'admin')
        )
