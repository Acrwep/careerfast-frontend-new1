'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { storeLoginStatus } from '../Redux/Slice';
import { isTokenExpired, ShowModal } from '../ApiService/action';

export default function ClientRouteHandler({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useDispatch();
  const [roleId, setRoleId] = useState(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("loginDetails");
      if (stored) {
        const loginDetails = JSON.parse(stored);
        setRoleId(loginDetails.role_id);
      }
    } catch (error) {
      console.error("Invalid JSON in localStorage", error);
    }

    const checkToken = () => {
      const AccessToken = localStorage.getItem("AccessToken");
      if (AccessToken && isTokenExpired(AccessToken)) {
        ShowModal();
        localStorage.removeItem("AccessToken");
      }
    };

    checkToken();
    const intervalId = setInterval(checkToken, 60000);

    return () => clearInterval(intervalId);
  }, []);

  useEffect(() => {
    const handleTokenExpire = () => {
      router.push("/login");
    };

    window.addEventListener("tokenExpireUpdated", handleTokenExpire);
    return () => {
      window.removeEventListener("tokenExpireUpdated", handleTokenExpire);
    };
  }, [router]);

  useEffect(() => {
    const AccessToken = localStorage.getItem("AccessToken");
    const pathSegments = pathname.split("/").filter(Boolean);
    const pathName = pathSegments[0] || "";

    if (AccessToken) {
      dispatch(storeLoginStatus(true));
      
      if (!pathName || pathName === "/") return;

      const allowedPrefixes = [
        "job-details", "internship-details", "scholarship-details",
        "admin-dashboard", "edit-opportunity", "blog", "course",
        "mentor", "competitions", "admin-profile"
      ];

      if (allowedPrefixes.some(prefix => pathName.includes(prefix))) return;

      const allowedRoutes = [
        "jobs", "internship", "scholarship", "internship-filter", "job-filter"
      ];

      if (allowedRoutes.includes(pathName)) return;

      // Keep current path if it's already there to avoid infinite loops
      // router.replace(pathname); 
    } else {
      dispatch(storeLoginStatus(false));
      if (pathName === "register") {
        // router.replace("/register");
      } else if (pathName === "login") {
        // router.replace("/login");
      } else if ([
        "internship", "internship-filter", "job-filter", "scholarship", 
        "course", "event-filter", "workshop-filter", "blogs", "mentors", 
        "mentor", "competitions"
      ].includes(pathName)) {
        return;
      } else if (pathname.startsWith("/blog/")) {
        return;
      } else if (pathname.includes("/job-details/")) {
        return;
      }
    }
  }, [pathname, dispatch]);

  return <>{children}</>;
}
