const PageWrapper = ({ children, className = "" }) => {
  return (
    <div
      className={`p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full ${className}`}
    >
      {children}
    </div>
  );
};

export default PageWrapper;