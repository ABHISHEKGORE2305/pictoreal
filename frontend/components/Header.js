"use client";
import { useAuth } from "@/contexts/AuthContext";
import Link from "next/link";
import { useState, useEffect } from "react";
import {
  FiLogOut,
  FiUser,
  FiHome,
  FiClock,
  FiFileText,
  FiCalendar,
  FiShield,
  FiMenu,
  FiX,
} from "react-icons/fi";

export default function Header() {
  const { user, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Close mobile menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isMenuOpen && !event.target.closest(".header-menu")) {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, [isMenuOpen]);

  const handleLogout = () => {
    logout();
    setIsMenuOpen(false);
  };

  const navLinks = user
    ? [
        {
          href: "/dashboard",
          label: "Dashboard",
          icon: <FiHome className="w-4 h-4" />,
        },
        {
          href: "/attendance",
          label: "Attendance",
          icon: <FiClock className="w-4 h-4" />,
        },
        {
          href: "/reports",
          label: "Reports",
          icon: <FiFileText className="w-4 h-4" />,
        },
        {
          href: "/leave",
          label: "Leave",
          icon: <FiCalendar className="w-4 h-4" />,
        },
        ...(user.role === "admin"
          ? [
              {
                href: "/admin",
                label: "Admin",
                icon: <FiShield className="w-4 h-4" />,
              },
            ]
          : []),
      ]
    : [];

  return (
    <header className="sticky top-0 z-50 w-full bg-indigo-600">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center space-x-2 text-white hover:opacity-90"
          >
            <div className="bg-white/20 p-2 rounded-lg">
              <FiClock className="w-6 h-6" />
            </div>
            <span className="text-xl font-bold">
              Attendance<span className="text-yellow-300">Pro</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="flex items-center space-x-2 px-4 py-2 rounded-lg text-white hover:bg-white/10"
              >
                {link.icon}
                <span className="font-medium">{link.label}</span>
              </Link>
            ))}
            <li className="nav-item">
              <Link className="nav-link" href="/qr-scan">
                <i className="bi bi-qr-code-scan me-1"></i>
                Scan QR
              </Link>
            </li>
          </nav>

          {/* User Actions */}
          <div className="hidden md:flex items-center space-x-4">
            {user ? (
              <>
                <div className="flex items-center space-x-3">
                  <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-r from-yellow-400 to-orange-400 text-white font-semibold">
                    {user.full_name?.charAt(0) ||
                      user.username?.charAt(0) ||
                      "U"}
                  </div>
                  <div className="hidden lg:block">
                    <p className="text-sm font-medium text-white">
                      {user.full_name || user.username}
                    </p>
                    <div className="flex items-center space-x-1">
                      <span className="text-xs text-white/80">
                        {user.role === "admin" ? "Administrator" : "Staff"}
                      </span>
                      {user.role === "admin" && (
                        <span className="inline-block w-2 h-2 rounded-full bg-green-400"></span>
                      )}
                    </div>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-white/20 text-white hover:bg-white/30"
                >
                  <FiLogOut className="w-4 h-4" />
                  <span className="font-medium">Logout</span>
                </button>
              </>
            ) : (
              <div className="flex items-center space-x-3">
                <Link
                  href="/login"
                  className="px-4 py-2 rounded-lg text-indigo-600 bg-white hover:bg-gray-50 font-medium"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="px-4 py-2 rounded-lg bg-gradient-to-r from-yellow-400 to-orange-400 text-white font-medium hover:from-yellow-500 hover:to-orange-500"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden flex items-center justify-center w-10 h-10 rounded-lg bg-white/20 text-white hover:bg-white/30"
          >
            {isMenuOpen ? (
              <FiX className="w-6 h-6" />
            ) : (
              <FiMenu className="w-6 h-6" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="header-menu md:hidden mt-4 pb-4 pt-2 border-t border-white/20">
            {/* Mobile Navigation Links */}
            {navLinks.length > 0 && (
              <div className="mb-4">
                <div className="text-xs font-semibold text-white/60 uppercase tracking-wider mb-2 px-2">
                  Navigation
                </div>
                <div className="space-y-1">
                  {navLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setIsMenuOpen(false)}
                      className="flex items-center space-x-3 px-4 py-3 rounded-lg text-white hover:bg-white/10"
                    >
                      <div className="text-white/80">{link.icon}</div>
                      <span>{link.label}</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* User Info & Actions */}
            {user ? (
              <div className="space-y-4">
                <div className="px-4 py-3 rounded-lg bg-white/10">
                  <div className="flex items-center space-x-3 mb-2">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-r from-yellow-400 to-orange-400 text-white font-semibold text-lg">
                      {user.full_name?.charAt(0) ||
                        user.username?.charAt(0) ||
                        "U"}
                    </div>
                    <div>
                      <p className="font-semibold text-white">
                        {user.full_name || user.username}
                      </p>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-white/80">
                          {user.role === "admin" ? "Administrator" : "Staff"}
                        </span>
                        {user.role === "admin" && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-400/20 text-green-300">
                            Admin
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center space-x-2 px-4 py-3 rounded-lg bg-gradient-to-r from-red-500 to-pink-500 text-white font-medium hover:from-red-600 hover:to-pink-600"
                >
                  <FiLogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <Link
                  href="/login"
                  onClick={() => setIsMenuOpen(false)}
                  className="block w-full px-4 py-3 text-center rounded-lg text-indigo-600 bg-white hover:bg-gray-50 font-medium"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setIsMenuOpen(false)}
                  className="block w-full px-4 py-3 text-center rounded-lg bg-gradient-to-r from-yellow-400 to-orange-400 text-white font-medium hover:from-yellow-500 hover:to-orange-500"
                >
                  Create Account
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
