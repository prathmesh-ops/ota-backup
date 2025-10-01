/** @type {import('tailwindcss').Config} */

const defaultTheme = require("tailwindcss/defaultTheme");

module.exports = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./app/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    fontFamily: {
      inter: ["inter var", "sans-serif"],
    },
    extend: {
      keyframes: {
        zoom: {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.2)' },
        },
      },
      animation: {
        'zoom-in-out': 'zoom 2s ease-in-out infinite',
      },
      placeholderColor: {
        light: "#a0aec0",
      },
      placeholderOpacity: {
        50: "0.5",
      },
      colors: {
        current: "currentColor",
        primary: {
          light: "#D71E3A0A",
          default: "#D71E3A",
          dark: "#B71F3C ",
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          light: "#66FFB1",
          default: "#03FE83",
          dark: "#02C468",
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        yellow: {
          light: "#FFF9E6",
          DEFAULT: "#FFB800",
          soft: "#DDA822",
          muted: "#F3B51880",
          foreground: "hsl(var(--yellow-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        chart: {
          1: "hsl(var(--chart-1))",
          2: "hsl(var(--chart-2))",
          3: "hsl(var(--chart-3))",
          4: "hsl(var(--chart-4))",
          5: "hsl(var(--chart-5))",
        },
        text_gray: "#D1D5DB",
        text_lightGray: "#9CA3AF",
      },
      width: {
        1536: "1536px",
      },
      height: {
        150: "37.5rem",
      },
      margin: {
        30: "7.5rem",
      },
      fontFamily: {
        inter: ["inter var", ...defaultTheme.fontFamily.sans],
      },
      typography: {
        DEFAULT: {
          css: {
            body: {
              fontFamily: "inter",
            },
            h1: {
              fontFamily: "inter",
            },
            h2: {
              fontFamily: "inter",
            },
            h3: {
              fontFamily: "inter",
            },
            "blockquote p:first-of-type::before": {
              content: "none",
            },
            "blockquote p:first-of-type::after": {
              content: "none",
            },
          },
        },
      },
      keyframes: {
        wiggle: {
          "0%, 100%": {
            transform: "translateX(0%)",
            transformOrigin: "50% 50%",
          },
          "15%": {
            transform: "translateX(-6px) rotate(-6deg)",
          },
          "30%": {
            transform: "translateX(9px) rotate(6deg)",
          },
          "45%": {
            transform: "translateX(-9px) rotate(-3.6deg)",
          },
          "60%": {
            transform: "translateX(3px) rotate(2.4deg)",
          },
          "75%": {
            transform: "translateX(-2px) rotate(-1.2deg)",
          },
        },
        "accordion-down": {
          from: {
            height: "0",
          },
          to: {
            height: "var(--radix-accordion-content-height)",
          },
        },
        "accordion-up": {
          from: {
            height: "var(--radix-accordion-content-height)",
          },
          to: {
            height: "0",
          },
        },
        "fade-in": {
          "0%": {
            opacity: "0",
            transform: "translateY(10px)",
          },
          "100%": {
            opacity: "1",
            transform: "translateY(0)",
          },
        },
        "scale-in": {
          "0%": {
            opacity: "0",
            transform: "scale(0.95)",
          },
          "100%": {
            opacity: "1",
            transform: "scale(1)",
          },
        },
        "slide-up": {
          "0%": {
            opacity: "0",
            transform: "translateY(20px)",
          },
          "100%": {
            opacity: "1",
            transform: "translateY(0)",
          },
        },
        "slide-down": {
          "0%": {
            opacity: "0",
            transform: "translateY(-20px)",
          },
          "100%": {
            opacity: "1",
            transform: "translateY(0)",
          },
        },
        glow: {
          "0%": {
            boxShadow: "0 0 0px rgba(230, 57, 70, 0.7)",
          },
          "50%": {
            boxShadow: "0 0 20px rgba(230, 57, 70, 0.5)",
          },
          "100%": {
            boxShadow: "0 0 0px rgba(230, 57, 70, 0.7)",
          },
        },
      },
      animation: {
        wiggle: "wiggle 0.8s both",
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "fade-in": "fade-in 0.5s ease-out forwards",
        "scale-in": "scale-in 0.3s ease-out forwards",
        "slide-up": "slide-up 0.6s ease-out forwards",
        "slide-down": "slide-down 0.6s ease-out forwards",
        "glow": "glow 2.5s infinite",
        'pulse-fast': 'pulse 0.8s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      fontSize: {
        heading: "28px",
        largeHeading: "30px",
        subheading: "20px",
        description: "14px",
      },
      boxShadow: {
        input: "0px 1px 2px 0px rgba(0, 0, 0, 0.05)",
        lightShadow: "0px 1px 3px 0px #0000001A",
        cardShadow: "0px 17.15px 21.44px -4.29px #0000001A",
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
    },
  },
  plugins: [
    require("@tailwindcss/typography"),
    require("@tailwindcss/forms"),
    require("tailwindcss-animate"),
    // require("@tailwindcss/line-clamp"),
  ],
};
