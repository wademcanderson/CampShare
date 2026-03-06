export const LOGO_DESIGNS = {
  // Logo Design 1: Simple Campervan Icon
  design1: {
    svg: `<svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <!-- Campervan body -->
      <rect x="8" y="24" width="48" height="24" rx="4" fill="#4A90E2"/>
      <!-- Windows -->
      <rect x="12" y="28" width="12" height="8" rx="2" fill="#E8F4F8"/>
      <rect x="28" y="28" width="12" height="8" rx="2" fill="#E8F4F8"/>
      <rect x="44" y="28" width="8" height="8" rx="2" fill="#E8F4F8"/>
      <!-- Wheels -->
      <circle cx="18" cy="48" r="6" fill="#2C3E50"/>
      <circle cx="18" cy="48" r="3" fill="#ECF0F1"/>
      <circle cx="46" cy="48" r="6" fill="#2C3E50"/>
      <circle cx="46" cy="48" r="3" fill="#ECF0F1"/>
      <!-- Roof detail -->
      <path d="M 10 24 L 16 16 L 48 16 L 54 24" fill="#357ABD"/>
    </svg>`,
    colors: { primary: '#4A90E2', secondary: '#357ABD' },
    name: 'Classic Camper'
  },

  // Logo Design 2: Happy Campervan Face
  design2: {
    svg: `<svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <!-- Van body -->
      <rect x="8" y="20" width="48" height="28" rx="6" fill="#FF6B6B"/>
      <!-- Windshield with happy face -->
      <rect x="14" y="24" width="36" height="16" rx="3" fill="#FFF5E6"/>
      <!-- Eyes -->
      <circle cx="24" cy="30" r="2" fill="#2C3E50"/>
      <circle cx="40" cy="30" r="2" fill="#2C3E50"/>
      <!-- Smile -->
      <path d="M 22 36 Q 32 40 42 36" stroke="#2C3E50" stroke-width="2" fill="none" stroke-linecap="round"/>
      <!-- Wheels -->
      <circle cx="18" cy="50" r="7" fill="#2C3E50"/>
      <circle cx="18" cy="50" r="4" fill="#ECF0F1"/>
      <circle cx="46" cy="50" r="7" fill="#2C3E50"/>
      <circle cx="46" cy="50" r="4" fill="#ECF0F1"/>
      <!-- Roof stripe -->
      <rect x="8" y="20" width="48" height="6" rx="6" fill="#E74C3C"/>
    </svg>`,
    colors: { primary: '#FF6B6B', secondary: '#E74C3C' },
    name: 'Happy Camper'
  },

  // Logo Design 3: Modern Minimal
  design3: {
    svg: `<svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <!-- Simplified van shape -->
      <path d="M 12 28 L 16 20 L 48 20 L 52 28 L 52 44 L 12 44 Z" fill="#6C5CE7"/>
      <!-- Window cutouts -->
      <rect x="20" y="24" width="10" height="8" rx="1" fill="white"/>
      <rect x="34" y="24" width="10" height="8" rx="1" fill="white"/>
      <!-- Wheels -->
      <circle cx="20" cy="46" r="5" fill="#2C3E50"/>
      <circle cx="44" cy="46" r="5" fill="#2C3E50"/>
      <!-- Share icon overlay -->
      <circle cx="48" cy="16" r="8" fill="#00D9C0"/>
      <path d="M 45 16 L 51 16 M 48 13 L 48 19" stroke="white" stroke-width="2" stroke-linecap="round"/>
    </svg>`,
    colors: { primary: '#6C5CE7', secondary: '#00D9C0' },
    name: 'Modern Share'
  },

  // Logo Design 4: Camping Scene
  design4: {
    svg: `<svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <!-- Mountain background -->
      <path d="M 0 40 L 20 20 L 32 30 L 44 20 L 64 40" fill="#95E1D3"/>
      <!-- Campervan -->
      <rect x="20" y="36" width="24" height="16" rx="3" fill="#F38181"/>
      <rect x="24" y="40" width="6" height="6" rx="1" fill="#FFF"/>
      <rect x="34" y="40" width="6" height="6" rx="1" fill="#FFF"/>
      <!-- Wheels -->
      <circle cx="26" cy="52" r="4" fill="#2C3E50"/>
      <circle cx="38" cy="52" r="4" fill="#2C3E50"/>
      <!-- Trees -->
      <circle cx="10" cy="46" r="4" fill="#38ADA9"/>
      <circle cx="54" cy="44" r="4" fill="#38ADA9"/>
      <!-- Sun -->
      <circle cx="52" cy="16" r="6" fill="#FDCB6E"/>
    </svg>`,
    colors: { primary: '#F38181', secondary: '#95E1D3' },
    name: 'Adventure Scene'
  },

  // Logo Design 5: Sharing Community
  design5: {
    svg: `<svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <!-- Van in center -->
      <rect x="24" y="28" width="16" height="12" rx="2" fill="#3498DB"/>
      <circle cx="28" cy="42" r="3" fill="#2C3E50"/>
      <circle cx="36" cy="42" r="3" fill="#2C3E50"/>
      <!-- Sharing circles around van -->
      <circle cx="16" cy="24" r="8" fill="#E8F5E9" stroke="#4CAF50" stroke-width="2"/>
      <circle cx="48" cy="24" r="8" fill="#E8F5E9" stroke="#4CAF50" stroke-width="2"/>
      <circle cx="16" cy="40" r="8" fill="#E8F5E9" stroke="#4CAF50" stroke-width="2"/>
      <circle cx="48" cy="40" r="8" fill="#E8F5E9" stroke="#4CAF50" stroke-width="2"/>
      <!-- Connection lines -->
      <line x1="22" y1="28" x2="20" y2="30" stroke="#4CAF50" stroke-width="1.5"/>
      <line x1="38" y1="28" x2="44" y2="30" stroke="#4CAF50" stroke-width="1.5"/>
    </svg>`,
    colors: { primary: '#3498DB', secondary: '#4CAF50' },
    name: 'Share Network'
  }
};

export const BRAND_NAME = 'CampShare';
export const TAGLINE = 'Share the Adventure';
