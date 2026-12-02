// "use client";

// import React, { createContext, useContext, useState } from "react";
// import { createPortal } from "react-dom";
// import { RxCrossCircled } from "react-icons/rx";

// const DrawerContext = createContext();

// const sizeMap = {
//   sm: "320px",
//   md: "420px",
//   lg: "520px",
//   xl: "720px",
//   full: "100%",
// };

// export function Drawer({
//   children,
//   side = "right",
//   size = "md",
//   width,
//   height,
// }) {
//   const [open, setOpen] = useState(false);

//   return (
//     <DrawerContext.Provider
//       value={{ open, setOpen, side, size, width, height }}
//     >
//       {children}
//     </DrawerContext.Provider>
//   );
// }

// export function DrawerTrigger({ children }) {
//   const { setOpen } = useContext(DrawerContext);

//   return (
//     <div onClick={() => setOpen(true)} className="inline-block">
//       {children}
//     </div>
//   );
// }

// export function DrawerContent({ children, className = "" }) {
//   const { open, setOpen, side, size, width, height } =
//     useContext(DrawerContext);

//   const resolvedWidth = width || sizeMap[size];
//   const resolvedHeight = height || sizeMap[size];

//   const sideStyles = {
//     left: {
//       class: `${open ? "translate-x-0" : "-translate-x-full"} left-0 top-0 h-full`,
//       style: { width: resolvedWidth },
//     },
//     right: {
//       class: `${open ? "translate-x-0" : "translate-x-full"} right-0 top-0 h-full`,
//       style: { width: resolvedWidth },
//     },
//     top: {
//       class: `${open ? "translate-y-0" : "-translate-y-full"} top-0 left-0 w-full`,
//       style: { height: resolvedHeight },
//     },
//     bottom: {
//       class: `${open ? "translate-y-0" : "translate-y-full"} bottom-0 left-0 w-full`,
//       style: { height: resolvedHeight },
//     },
//   };

//   const current = sideStyles[side];

//   return createPortal(
//     <>
//       {/* Overlay */}
//       <div
//         onClick={() => setOpen(false)}
//         className={`fixed inset-0 bg-black/40 z-100 transition-opacity ${
//           open ? "opacity-100 visible" : "opacity-0 invisible"
//         }`}
//       />

//       {/* Drawer */}
//       <div
//         style={current.style}
//         className={`fixed bg-white shadow-xl z-100 transform transition-transform duration-300 flex flex-col ${current.class} ${className}`}
//       >
//         {children}
//       </div>
//     </>,
//     document.body
//   );
// }

// export function DrawerHeader({ children }) {
//   const { setOpen } = useContext(DrawerContext);

//   return (
//     <div className="flex items-center justify-between border-b p-4">
//       <h2 className="text-lg text-gray-700 font-semibold">{children}</h2>

//       <button
//         onClick={() => setOpen(false)}
//         className="text-gray-500 hover:text-black cursor-pointer"
//       >
//         <RxCrossCircled size={24} />
//       </button>
//     </div>
//   );
// }

// export function DrawerBody({ children }) {
//   return <div className="flex-1 overflow-y-auto p-4">{children}</div>;
// }

// export function DrawerFooter({ children }) {
//   return (
//     <div className="border-t p-4 flex items-center justify-end gap-2">
//       {children}
//     </div>
//   );
// }

// Drawer.Trigger = DrawerTrigger;
// Drawer.Content = DrawerContent;
// Drawer.Header = DrawerHeader;
// Drawer.Body = DrawerBody;
// Drawer.Footer = DrawerFooter;

"use client";

import React, { createContext, useContext, useState } from "react";
import { createPortal } from "react-dom";
import { RxCrossCircled } from "react-icons/rx";

const DrawerContext = createContext();

const sizeMap = {
  sm: "320px",
  md: "420px",
  lg: "520px",
  xl: "720px",
  full: "100%",
};

export function Drawer({
  children,
  side = "right",
  size = "md",
  width,
  height,
  open: controlledOpen,
  onOpenChange,
}) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);

  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolledOpen;

  const setOpen = (val) => {
    if (!isControlled) setUncontrolledOpen(val);
    onOpenChange?.(val);
  };

  return (
    <DrawerContext.Provider
      value={{ open, setOpen, side, size, width, height }}
    >
      {children}
    </DrawerContext.Provider>
  );
}

// Hook to access/control the drawer from any descendant (or from outside via
// the Drawer's `open`/`onOpenChange` props, e.g. to close it after a mutation)
export function useDrawer() {
  const ctx = useContext(DrawerContext);
  if (!ctx) {
    throw new Error("useDrawer must be used within a <Drawer>");
  }
  return ctx;
}

export function DrawerTrigger({ children }) {
  const { setOpen } = useContext(DrawerContext);

  return (
    <div onClick={() => setOpen(true)} className="inline-block">
      {children}
    </div>
  );
}

export function DrawerContent({ children, className = "" }) {
  const { open, setOpen, side, size, width, height } =
    useContext(DrawerContext);

  const resolvedWidth = width || sizeMap[size];
  const resolvedHeight = height || sizeMap[size];

  const sideStyles = {
    left: {
      class: `${
        open ? "translate-x-0" : "-translate-x-full"
      } left-0 top-0 h-full`,
      style: { width: resolvedWidth },
    },
    right: {
      class: `${
        open ? "translate-x-0" : "translate-x-full"
      } right-0 top-0 h-full`,
      style: { width: resolvedWidth },
    },
    top: {
      class: `${
        open ? "translate-y-0" : "-translate-y-full"
      } top-0 left-0 w-full`,
      style: { height: resolvedHeight },
    },
    bottom: {
      class: `${
        open ? "translate-y-0" : "translate-y-full"
      } bottom-0 left-0 w-full`,
      style: { height: resolvedHeight },
    },
  };

  const current = sideStyles[side];

  return createPortal(
    <>
      {/* Overlay */}
      <div
        onClick={() => setOpen(false)}
        className={`fixed inset-0 bg-black/40 z-100 transition-opacity ${
          open ? "opacity-100 visible" : "opacity-0 invisible"
        }`}
      />

      {/* Drawer */}
      <div
        style={current.style}
        className={`fixed bg-white shadow-xl z-100 transform transition-transform duration-300 flex flex-col ${current.class} ${className}`}
      >
        {children}
      </div>
    </>,
    document.body
  );
}

export function DrawerHeader({ children }) {
  const { setOpen } = useContext(DrawerContext);

  return (
    <div className="flex items-center justify-between border-b p-4">
      <h2 className="text-lg text-gray-700 font-semibold">{children}</h2>

      <button
        onClick={() => setOpen(false)}
        className="text-gray-500 hover:text-black cursor-pointer"
      >
        <RxCrossCircled size={24} />
      </button>
    </div>
  );
}

export function DrawerBody({ children }) {
  return <div className="flex-1 overflow-y-auto p-4">{children}</div>;
}

export function DrawerFooter({ children }) {
  return (
    <div className="border-t p-4 flex items-center justify-end gap-2">
      {children}
    </div>
  );
}

Drawer.Trigger = DrawerTrigger;
Drawer.Content = DrawerContent;
Drawer.Header = DrawerHeader;
Drawer.Body = DrawerBody;
Drawer.Footer = DrawerFooter;
