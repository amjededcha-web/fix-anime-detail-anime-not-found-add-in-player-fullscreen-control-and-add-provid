interface CharacterRoleFilterProps {
  selectedRole: string;
  onRoleChange: (role: string) => void;
  className?: string;
  darkMode?: boolean;
}

const ROLES = [
  { value: "all", label: "الكل" },
  { value: "main", label: "رئيسي" },
  { value: "supporting", label: "داعم" },
];

export default function CharacterRoleFilter({
  selectedRole,
  onRoleChange,
  className = "",
  darkMode = false,
}: CharacterRoleFilterProps) {
  if (darkMode) {
    return (
      <div className={`flex items-center gap-2 ${className}`} dir="rtl">
        {ROLES.map((role) => {
          const isActive = selectedRole === role.value;
          return (
            <button
              type="button"
              key={role.value}
              onClick={() => onRoleChange(role.value)}
              className="px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200"
              style={{
                backgroundColor: isActive ? "#c0392b" : "#2a0d0d",
                color: isActive ? "white" : "rgba(255,255,255,0.6)",
                border: isActive ? "1px solid #e74c3c" : "1px solid #3a1010",
              }}
            >
              {role.label}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-2 ${className}`} dir="rtl">
      {ROLES.map((role) => {
        const isActive = selectedRole === role.value;
        return (
          <button
            type="button"
            key={role.value}
            onClick={() => onRoleChange(role.value)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 border ${
              isActive
                ? "bg-portal-green text-black border-portal-green shadow-sm shadow-portal-green/30"
                : "bg-card/50 text-muted-foreground border-portal-green/20 hover:border-portal-green/40 hover:text-foreground"
            }`}
          >
            {role.label}
          </button>
        );
      })}
    </div>
  );
}
