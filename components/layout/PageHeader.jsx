"use client";

import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import { GiExitDoor } from "react-icons/gi";
import { useRouter } from "next/navigation";

const PageHeader = ({
  title,

  addButton = {},
  exitButton = {},

  children,
}) => {
  const router = useRouter();

  const {
    show: showAdd = false,
    label = "Add",
    icon = <FiPlus className="w-5 h-5" />,
    variant = "danger",
    href,
    onClick,
    ...addProps
  } = addButton;

  const {
    show: showExit = false,
    label: exitLabel = "Exit",
    icon: exitIcon = <GiExitDoor className="w-5 h-5" />,
    variant: exitVariant = "outline",
    href: exitHref = "/dashboard",
    onClick: exitClick,
    ...exitProps
  } = exitButton;

  const handleAdd = () => {
    if (onClick) return onClick();

    if (href) router.push(href);
  };

  const handleExit = () => {
    if (exitClick) return exitClick();

    if (exitHref) router.push(exitHref);
  };

  return (
    <div className="flex items-center justify-between gap-4">
      <h2 className="text-xl md:text-3xl font-semibold capitalize text-gray-700">
        {title}
      </h2>

      <div className="flex items-center gap-2">
        {children}

        {showAdd && (
          <Button variant={variant} onClick={handleAdd} {...addProps}>
            {icon}
            {label}
          </Button>
        )}

        {showExit && (
          <Button variant={exitVariant} onClick={handleExit} {...exitProps}>
            {exitIcon}
            {exitLabel}
          </Button>
        )}
      </div>
    </div>
  );
};

export default PageHeader;
