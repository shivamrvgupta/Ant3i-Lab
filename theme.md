/* Ant3i theme tokens, taken from the Ant3i website: dark industrial-tech, signal red, red-to-silver card frames.
   Dark is the default; the light overrides are in the second block. The top bar switch sets data-bs-theme on <html>. */
:root {
  color-scheme: dark;
  --link-hover: #FFFFFF;  --link-hover-rgb: 255, 255, 255;
  --danger-rgb: 255, 107, 107;

  /* Brand reds */
  --brand-primary: #DD3333;
  --brand-primary-rgb: 221, 51, 51;
  --brand-highlight: #EC4444;       /* links, icons, accents on dark */
  --brand-highlight-rgb: 236, 68, 68;
  --brand-primary-soft: rgba(227, 40, 43, .12);
  --brand-ring: rgba(221, 51, 51, .28);
  --brand-on-primary: #FFFFFF;
  --gradient-button: linear-gradient(180deg, #E83D3D, #C42C2C);
  --gradient-button-hover: linear-gradient(180deg, #EC4444, #D13131);
  --gradient-stat: linear-gradient(180deg, #FF6A6A, #DD3333);

  /* Surfaces */
  --bg: #07080B;
  --bg-alt: #0B0D12;
  --surface: #10131B;
  --gradient-card: linear-gradient(180deg, #10141E 0%, #0C0F16 55%, #090A0E 100%);
  --fill-1: rgba(255, 255, 255, .03);
  --fill-2: rgba(255, 255, 255, .05);
  --fill-3: rgba(255, 255, 255, .12);

  /* Signature card frame */
  --gradient-frame: linear-gradient(32deg, rgba(221, 51, 51, .5) 0%, rgba(221, 51, 51, .16) 20%,
    rgba(255, 255, 255, .06) 48%, rgba(255, 255, 255, .2) 80%, rgba(255, 255, 255, .38) 100%);
  --gradient-frame-hover: linear-gradient(32deg, rgba(221, 51, 51, .75) 0%, rgba(221, 51, 51, .24) 20%,
    rgba(255, 255, 255, .1) 48%, rgba(255, 255, 255, .38) 80%, rgba(255, 255, 255, .6) 100%);

  /* Glass (sidebar, top bar) */
  --gradient-glass: linear-gradient(150deg, rgba(255, 255, 255, .10), rgba(255, 255, 255, .03) 60%, rgba(255, 255, 255, .06)),
    linear-gradient(rgba(12, 13, 18, .78), rgba(12, 13, 18, .78));
  --glass-filter: blur(20px) saturate(155%);

  /* Page background layers */
  --glow-red: rgba(221, 51, 51, .06);
  --glow-cool: rgba(90, 120, 160, .12);
  --grid-line: rgba(255, 255, 255, .03);

  /* Text and borders */
  --text-strong: #FFFFFF;
  --text: #E6E6E6;
  --text-muted: #A3A6AF;
  --text-faint: #6B6F7A;
  --border: rgba(255, 255, 255, .115);
  --border-strong: rgba(255, 255, 255, .205);

  /* Status */
  --success: #2BD67B;  --success-soft: rgba(43, 214, 123, .12);
  --warning: #F5B342;  --warning-soft: rgba(245, 179, 66, .12);
  --danger:  #FF6B6B;  --danger-soft:  rgba(255, 77, 77, .13);
  --info:    #8FB4DC;  --info-soft:    rgba(90, 120, 160, .2);
  --neutral: #A3A6AF;  --neutral-soft: rgba(255, 255, 255, .06);
  --live: #2BD67B;     --live-soft: rgba(43, 214, 123, .12);  /* IoT / online / live data */
  --gradient-live: linear-gradient(90deg, #1FA862, #2BD67B);

  /* Shape, depth, motion */
  --radius-sm: 8px; --radius-input: 12px; --radius: 18px; --radius-lg: 24px; --radius-pill: 100px;
  --shadow: 0 30px 60px -36px rgba(0, 0, 0, .9);
  --shadow-hover: 0 30px 60px -36px rgba(0, 0, 0, .9), -8px 16px 44px -24px rgba(221, 51, 51, .3);
  --ease: cubic-bezier(.16, 1, .3, 1);

  /* Type */
  --font-head: 'Montserrat', system-ui, sans-serif;
  --font-body: 'Montserrat', system-ui, sans-serif;
  --font-mono: 'JetBrains Mono', ui-monospace, monospace;
}

/* Light theme: same brand reds, type and shapes. Only surfaces, text, borders and status shades change. */
:root[data-bs-theme="light"] {
  color-scheme: light;
  --link-hover: #8F1B1B;  --link-hover-rgb: 143, 27, 27;
  --danger-rgb: 180, 35, 35;

  --brand-highlight: #C42C2C;
  --brand-highlight-rgb: 196, 44, 44;
  --brand-primary-soft: rgba(221, 51, 51, .08);
  --brand-ring: rgba(221, 51, 51, .22);
  --gradient-stat: linear-gradient(180deg, #E83D3D, #B42323);

  --bg: #F4F5F8;
  --bg-alt: #FFFFFF;
  --surface: #FFFFFF;
  --gradient-card: linear-gradient(180deg, #FFFFFF 0%, #FEFEFF 55%, #FBFBFD 100%);
  --fill-1: rgba(12, 16, 28, .025);
  --fill-2: rgba(12, 16, 28, .035);
  --fill-3: rgba(12, 16, 28, .09);

  --gradient-frame: linear-gradient(32deg, rgba(221, 51, 51, .5) 0%, rgba(221, 51, 51, .16) 20%,
    rgba(16, 20, 30, .08) 48%, rgba(16, 20, 30, .13) 80%, rgba(16, 20, 30, .22) 100%);
  --gradient-frame-hover: linear-gradient(32deg, rgba(221, 51, 51, .75) 0%, rgba(221, 51, 51, .24) 20%,
    rgba(16, 20, 30, .12) 48%, rgba(16, 20, 30, .26) 80%, rgba(16, 20, 30, .4) 100%);

  --gradient-glass: linear-gradient(150deg, rgba(255, 255, 255, .9), rgba(255, 255, 255, .65) 60%, rgba(255, 255, 255, .8)),
    linear-gradient(rgba(255, 255, 255, .78), rgba(255, 255, 255, .78));

  --glow-red: rgba(221, 51, 51, .07);
  --glow-cool: rgba(90, 120, 160, .14);
  --grid-line: rgba(12, 16, 28, .04);

  --text-strong: #0B0D12;
  --text: #20242E;
  --text-muted: #565C69;
  --text-faint: #858B97;
  --border: rgba(12, 16, 28, .11);
  --border-strong: rgba(12, 16, 28, .22);

  --success: #0F7A43;  --success-soft: rgba(31, 168, 98, .11);
  --warning: #8F5600;  --warning-soft: rgba(245, 179, 66, .18);
  --danger:  #B42323;  --danger-soft:  rgba(221, 51, 51, .09);
  --info:    #2B5884;  --info-soft:    rgba(90, 120, 160, .14);
  --neutral: #565C69;  --neutral-soft: rgba(12, 16, 28, .05);
  --live: #0F7A43;     --live-soft: rgba(31, 168, 98, .11);
  --gradient-live: linear-gradient(90deg, #12804A, #1FA862);

  --shadow: 0 20px 44px -34px rgba(16, 20, 36, .45);
  --shadow-hover: 0 24px 48px -32px rgba(16, 20, 36, .5), -8px 16px 40px -26px rgba(221, 51, 51, .3);
}
