"use client";

import React from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";

const Sidebar: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();

  const menuItems = [
    { name: "Dashboard", icon: "fa-solid fa-chart-line", path: "/dashboard" },
    { name: "Users", icon: "fa-solid fa-users", path: "/user/list" },
    { name: "Vehicle Types", icon: "fa-solid fa-car", path: "/cars/car-types" },

    // Cars dropdown
    {
      name: "Cars",
      icon: "fa-solid fa-car-side",
      path: "/carList",
      hasDropdown: true,
      children: [
        {
          name: "Car Listing",
          icon: "fa-solid fa-car",
          path: "/carList/car-list",
        },
        {
          name: "Bookings",
          icon: "fa-solid fa-calendar-check",
          path: "/allBookings/bookings",
        },
      ],
    },

    // Road Carriers
    {
      name: "Road Carriers",
      icon: "fa-solid fa-road",
      path: "/delivery/by-road",
      hasDropdown: true,
      children: [
        {
          name: "Agents",
          icon: "fa-solid fa-user-tie",
          path: "/deliveryAgent/delivery-agents",
        },
        {
          name: "Deliveries",
          icon: "fa-solid fa-box",
          path: "/deliverySenders/delivery-senders",
        },
      ],
    },

    // Air Carriers
    {
      name: "Air Carriers",
      icon: "fa-solid fa-plane",
      path: "/delivery/by-air",
      hasDropdown: true,
      children: [
        {
          name: "Agents",
          icon: "fa-solid fa-user-tie",
          path: "/DeliveryAgentByAir/delivery-agents-by-air",
        },
        {
          name: "Deliveries",
          icon: "fa-solid fa-box-open",
          path: "/deliverySenderByAir/delivery-sender-by-air",
        },
      ],
    },

    // Deleted Accounts dropdown
    {
      name: "Account Deletion",
      icon: "fa-solid fa-trash",
      path: "/deletedAccounts",
      hasDropdown: true,
      children: [
        {
          name: "Deleted Users",
          icon: "fa-solid fa-user-minus",
          path: "/deletedAccounts/deleted-accounts",
        },
        {
          name: "Reasons",
          icon: "fa-solid fa-list-alt",
          path: "/deleteAccountReasons/deleted-accounts-reasons",
        },
      ],
    },
    {
      name: "Help & Support",
      icon: "fa-solid fa-headset",
      path: "/helpAndSupport/help-and-support"
    },


    {
      name: "Commissions",
      icon: "fa-solid fa-dollar-sign",
      path: "/commissions",
    },
    {
      name: "Transactions",
      icon: "fa-solid fa-money-bill-transfer",
      path: "/transactions",
    },

    // Help & Support (single item, no dropdown)

    {
      name: "Configuration",
      icon: "fa-solid fa-gear",
      path: "/configuration"
    },
  ];

  const [openDropdown, setOpenDropdown] = React.useState<string | null>(null);

  const toggleDropdown = (key: string, defaultPath?: string) => {
    setOpenDropdown((prev) => {
      if (prev === key) return null;
      if (defaultPath) {
        router.push(defaultPath);
      }
      return key;
    });
  };

  return (
    <div className="h-screen text-black px-4 py-2 flex flex-col shadow-md">
      <div className="flex items-center justify-center py-2 mb-2">
        <img src="/images/Logo.png" alt="Logo" className="w-44 h-auto object-contain" />
      </div>

      <nav className="space-y-1 text-sm text-secondary mt-4 font-semibold">
        {menuItems.map((item) => {
          let isActive = false;

          if (item.name === "Users") {
            isActive =
              pathname?.startsWith("/user/view") ||
              pathname?.startsWith("/user/list") ||
              pathname?.startsWith("/userBookingTable/") ||
              pathname?.startsWith("/userListedCarTable/") ||
              pathname?.startsWith("/userAsAgentByRoadTable/") ||
              pathname?.startsWith("/userDeliveriesByRoadTable/") ||
              pathname?.startsWith("/userAsAgentsByAirTable/") ||
              pathname?.startsWith("/userDeliveriesByAirTable/");
          } else if (item.name === "Vehicle Types") {
            isActive =
              pathname?.startsWith("/cars/car-types") ||
              pathname?.startsWith("/cars/add");
          } else if (item.name === "Cars") {
            isActive =
              pathname?.startsWith("/carList/car-list") ||
              pathname?.startsWith("/carList/view") ||
              pathname?.startsWith("/allBookings/view") ||
              pathname?.startsWith("/allBookings/bookings");
          } else if (item.name === "Road Carriers") {
            isActive =
              pathname?.startsWith("/deliveryAgent/") ||
              pathname?.startsWith("/deliverySenders/") ||
              pathname?.startsWith("/deliveryAgent/view") ||
              pathname?.startsWith("/deliverySenders/view");
          } else if (item.name === "Air Carriers") {
            isActive =
              pathname?.startsWith("/DeliveryAgentByAir/") ||
              pathname?.startsWith("/deliverySenderByAir/") ||
              pathname?.startsWith("/DeliveryAgentByAir/view") ||
              pathname?.startsWith("/deliverySenderByAir/view");
          } else if (item.name === "Account Deletion") {
            // Handle both Users and Reasons under Account Deletion
            isActive =
              pathname?.startsWith("/deletedAccounts/") ||
              pathname?.startsWith("/deleteAccountReasons/") ||
              pathname === "/deletedAccounts/deleted-accounts" ||
              pathname === "/deleteAccountReasons/deleted-accounts-reasons" ||
              pathname?.startsWith("/deletedAccounts/view/") ||
              pathname?.startsWith("/deleteAccountReasons/view/");
          } else if (item.name === "Help & Support") {
            // Handle all Help & Support related paths
            isActive =
              pathname?.startsWith("/helpAndSupport/") ||
              pathname === "/helpAndSupport/help-and-support" ||
              pathname?.startsWith("/helpAndSupport/view/") ||
              pathname?.startsWith("/helpAndSupport/edit/");
          } else if (item.name === "Transactions") {
            isActive = pathname?.startsWith("/transactions");
          } else {
            isActive = pathname === item.path;
          }

          if (!item.hasDropdown) {
            return (
              <Link
                key={item.path}
                href={item.path}
                className={`block w-full px-2 py-1 shadow-sm rounded-md transition duration-200 ${isActive
                  ? "bg-white text-primary  font-bold"
                  : "hover:bg-white/50 hover:text-primary hover:shadow-md text-white"
                  }`}
              >
                <div className="grid grid-cols-[auto_1fr] items-center gap-x-3">
                  <i className={`${item.icon} text-lg`} />
                  <span>{item.name}</span>
                </div>
              </Link>
            );
          }

          const isOpen = openDropdown === item.name || isActive;

          return (
            <div key={item.path} className="space-y-1">
              <button
                type="button"
                onClick={() =>
                  toggleDropdown(item.name, item.children?.[0].path)
                }
                aria-expanded={isOpen}
                className={`w-full text-left px-2 py-1 shadow-sm rounded-md transition duration-200 ${isActive
                  ? "bg-white text-primary text-sm shadow font-bold"
                  : "hover:bg-white/70 hover:text-primary hover:shadow-md text-white"
                  }`}
              >
                <div className="grid grid-cols-[auto_1fr_auto] items-center gap-x-3">
                  <i className={`${item.icon} text-lg`} />
                  <span>{item.name}</span>
                  <i
                    className={`fa-solid ${isOpen ? "fa-caret-down" : "fa-caret-right"
                      } text-sm opacity-80`}
                    aria-hidden="true"
                  />
                </div>
              </button>

              {isOpen && Array.isArray(item.children) && (
                <div className="ml-4 space-y-1">
                  {item.children.map((child) => {
                    const childActive =
                      pathname === child.path ||
                      pathname?.startsWith(child.path) ||
                      (child.name === "Car Listing" &&
                        pathname?.startsWith("/carList/view")) ||
                      (child.name === "Bookings" &&
                        pathname?.startsWith("/allBookings/view")) ||
                      (child.name === "Agents" &&
                        (pathname?.startsWith("/deliveryAgent/view") ||
                          pathname?.startsWith("/DeliveryAgentByAir/view"))) ||
                      (child.name === "Deliveries" &&
                        (pathname?.startsWith("/deliverySenders/view") ||
                          pathname?.startsWith("/deliverySenderByAir/view"))) ||
                      // New conditions for  Account Deletion children
                      (child.name === "Users" &&
                        item.name === "Account Deletion" &&
                        (pathname?.startsWith("/deletedAccounts/") ||
                          pathname?.startsWith("/deletedAccounts/view/"))) ||
                      (child.name === "Reasons" &&
                        item.name === "Account Deletion" &&
                        (pathname?.startsWith("/deleteAccountReasons/") ||
                          pathname?.startsWith("/deleteAccountReasons/view/")));

                    return (
                      <Link
                        key={child.path}
                        href={child.path}
                        className={`block w-full px-2 py-1 rounded-md text-sm transition duration-200 ${childActive
                          ? "bg-white text-primary shadow font-bold"
                          : "hover:bg-white/70 hover:text-primary hover:shadow-md text-white"
                          }`}
                      >
                        <div className="grid grid-cols-[auto_1fr] items-center gap-x-2">
                          {child.icon && (
                            <i className={`${child.icon} text-sm`} />
                          )}
                          <span>{child.name}</span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </div>
  );
};

export default Sidebar;
