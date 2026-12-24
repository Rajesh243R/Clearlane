export const getBackFallbackPath = (pathname, role) => {
  if (pathname === "/" || pathname === "/home") {
    if (role === "admin") return "/admin";
    if (role === "user") return "/dashboard";
    return "/login";
  }

  const fallbackPaths = {
    "/login": "/",
    "/register": "/login",
    "/admin-login": "/",
    "/vehicle-details": "/register",
    "/admin": "/home",
    "/dashboard": "/home",
    "/detect": "/admin",
    "/services": "/admin",
    "/penalties": "/admin",
    "/payment": "/dashboard",
  };

  return fallbackPaths[pathname] || "/";
};

export const shouldShowBackButton = (pathname) =>
  pathname !== "/" && pathname !== "/home" && pathname !== "/dashboard";
