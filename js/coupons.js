// ============================================================
//  GAMEFORGE AI — COUPON SYSTEM
// ============================================================

const Coupons = (() => {

  const CODES = {
    'PRO-LIFE-L4UE-VTPC': { type: 'plan_forever', plan: 'pro', label: 'Pro Studio — Free for Life! 🔥' },
    'PRO-LIFE-LVSY-Y91S': { type: 'plan_forever', plan: 'pro', label: 'Pro Studio — Free for Life! 🔥' },
    'PRO-LIFE-LDY1-1CBT': { type: 'plan_forever', plan: 'pro', label: 'Pro Studio — Free for Life! 🔥' },
    'PRO-LIFE-T095-BWLC': { type: 'plan_forever', plan: 'pro', label: 'Pro Studio — Free for Life! 🔥' },
    'PRO-LIFE-EKX1-GO3T': { type: 'plan_forever', plan: 'pro', label: 'Pro Studio — Free for Life! 🔥' },
    'PRO-LIFE-0K0W-U7ID': { type: 'plan_forever', plan: 'pro', label: 'Pro Studio — Free for Life! 🔥' },
    'PRO-LIFE-PWKO-JMLQ': { type: 'plan_forever', plan: 'pro', label: 'Pro Studio — Free for Life! 🔥' },
    'PRO-LIFE-C015-DM0T': { type: 'plan_forever', plan: 'pro', label: 'Pro Studio — Free for Life! 🔥' },
    'PRO-LIFE-L2HZ-K2KA': { type: 'plan_forever', plan: 'pro', label: 'Pro Studio — Free for Life! 🔥' },
    'PRO-LIFE-ZE75-TSET': { type: 'plan_forever', plan: 'pro', label: 'Pro Studio — Free for Life! 🔥' },
    'PRO-LIFE-B9Z9-JBJN': { type: 'plan_forever', plan: 'pro', label: 'Pro Studio — Free for Life! 🔥' },
    'PRO-LIFE-2WDG-J1JK': { type: 'plan_forever', plan: 'pro', label: 'Pro Studio — Free for Life! 🔥' },
    'PRO-LIFE-37T7-035S': { type: 'plan_forever', plan: 'pro', label: 'Pro Studio — Free for Life! 🔥' },
    'PRO-LIFE-O1X8-75E0': { type: 'plan_forever', plan: 'pro', label: 'Pro Studio — Free for Life! 🔥' },
    'PRO-LIFE-NJLM-A26T': { type: 'plan_forever', plan: 'pro', label: 'Pro Studio — Free for Life! 🔥' },
    'PRO-LIFE-DZSH-V9DT': { type: 'plan_forever', plan: 'pro', label: 'Pro Studio — Free for Life! 🔥' },
    'PRO-LIFE-XTSS-J6IV': { type: 'plan_forever', plan: 'pro', label: 'Pro Studio — Free for Life! 🔥' },
    'PRO-LIFE-H2VR-6GVR': { type: 'plan_forever', plan: 'pro', label: 'Pro Studio — Free for Life! 🔥' },
    'PRO-LIFE-3T5G-HNKP': { type: 'plan_forever', plan: 'pro', label: 'Pro Studio — Free for Life! 🔥' },
    'PRO-LIFE-EFER-EMLY': { type: 'plan_forever', plan: 'pro', label: 'Pro Studio — Free for Life! 🔥' },
    'STU-LIFE-3K8T-P9C6': { type: 'plan_forever', plan: 'studio', label: 'Studio Plan — Free for Life! ⭐' },
    'STU-LIFE-GNKR-LDQ9': { type: 'plan_forever', plan: 'studio', label: 'Studio Plan — Free for Life! ⭐' },
    'STU-LIFE-OSYZ-AQOT': { type: 'plan_forever', plan: 'studio', label: 'Studio Plan — Free for Life! ⭐' },
    'STU-LIFE-VBWG-OW2T': { type: 'plan_forever', plan: 'studio', label: 'Studio Plan — Free for Life! ⭐' },
    'STU-LIFE-3B6U-9TYT': { type: 'plan_forever', plan: 'studio', label: 'Studio Plan — Free for Life! ⭐' },
    'STU-LIFE-3875-AFIW': { type: 'plan_forever', plan: 'studio', label: 'Studio Plan — Free for Life! ⭐' },
    'STU-LIFE-ODDX-72VG': { type: 'plan_forever', plan: 'studio', label: 'Studio Plan — Free for Life! ⭐' },
    'STU-LIFE-M8I0-RSQX': { type: 'plan_forever', plan: 'studio', label: 'Studio Plan — Free for Life! ⭐' },
    'STU-LIFE-QB0O-9GSB': { type: 'plan_forever', plan: 'studio', label: 'Studio Plan — Free for Life! ⭐' },
    'STU-LIFE-B4WT-5COC': { type: 'plan_forever', plan: 'studio', label: 'Studio Plan — Free for Life! ⭐' },
    'STU-LIFE-BUOY-J84L': { type: 'plan_forever', plan: 'studio', label: 'Studio Plan — Free for Life! ⭐' },
    'STU-LIFE-GSPJ-7KP9': { type: 'plan_forever', plan: 'studio', label: 'Studio Plan — Free for Life! ⭐' },
    'STU-LIFE-06FX-PTMZ': { type: 'plan_forever', plan: 'studio', label: 'Studio Plan — Free for Life! ⭐' },
    'STU-LIFE-GJW2-VAAO': { type: 'plan_forever', plan: 'studio', label: 'Studio Plan — Free for Life! ⭐' },
    'STU-LIFE-7ETR-J8UD': { type: 'plan_forever', plan: 'studio', label: 'Studio Plan — Free for Life! ⭐' },
    'CRE-LIFE-VC42-0BKJ': { type: 'plan_forever', plan: 'creator', label: 'Creator Plan — Free for Life! 💡' },
    'CRE-LIFE-ZBDH-TV5Q': { type: 'plan_forever', plan: 'creator', label: 'Creator Plan — Free for Life! 💡' },
    'CRE-LIFE-H5C5-WCM2': { type: 'plan_forever', plan: 'creator', label: 'Creator Plan — Free for Life! 💡' },
    'CRE-LIFE-CVL8-RVOH': { type: 'plan_forever', plan: 'creator', label: 'Creator Plan — Free for Life! 💡' },
    'CRE-LIFE-T4U4-SFM0': { type: 'plan_forever', plan: 'creator', label: 'Creator Plan — Free for Life! 💡' },
    'CRE-LIFE-NYCX-QIAV': { type: 'plan_forever', plan: 'creator', label: 'Creator Plan — Free for Life! 💡' },
    'CRE-LIFE-Q0A5-MU4Z': { type: 'plan_forever', plan: 'creator', label: 'Creator Plan — Free for Life! 💡' },
    'CRE-LIFE-JLVS-N4TB': { type: 'plan_forever', plan: 'creator', label: 'Creator Plan — Free for Life! 💡' },
    'CRE-LIFE-45RB-DQ9J': { type: 'plan_forever', plan: 'creator', label: 'Creator Plan — Free for Life! 💡' },
    'CRE-LIFE-J8NI-JLVO': { type: 'plan_forever', plan: 'creator', label: 'Creator Plan — Free for Life! 💡' },
    'CRE-LIFE-BG4H-NHS0': { type: 'plan_forever', plan: 'creator', label: 'Creator Plan — Free for Life! 💡' },
    'CRE-LIFE-YMTD-STWD': { type: 'plan_forever', plan: 'creator', label: 'Creator Plan — Free for Life! 💡' },
    'CRE-LIFE-BRAU-7CLL': { type: 'plan_forever', plan: 'creator', label: 'Creator Plan — Free for Life! 💡' },
    'CRE-LIFE-I76P-CC31': { type: 'plan_forever', plan: 'creator', label: 'Creator Plan — Free for Life! 💡' },
    'CRE-LIFE-OATG-2C7Z': { type: 'plan_forever', plan: 'creator', label: 'Creator Plan — Free for Life! 💡' },
    'PRO-MO-C3L8-GY31': { type: 'plan_month', plan: 'pro', label: '1 Month of Pro Studio — Free! 🎁' },
    'PRO-MO-ZCDY-Q9XM': { type: 'plan_month', plan: 'pro', label: '1 Month of Pro Studio — Free! 🎁' },
    'PRO-MO-8G1V-7E0N': { type: 'plan_month', plan: 'pro', label: '1 Month of Pro Studio — Free! 🎁' },
    'PRO-MO-EX93-PKLK': { type: 'plan_month', plan: 'pro', label: '1 Month of Pro Studio — Free! 🎁' },
    'PRO-MO-6WF1-O6PF': { type: 'plan_month', plan: 'pro', label: '1 Month of Pro Studio — Free! 🎁' },
    'PRO-MO-5X9O-UIWX': { type: 'plan_month', plan: 'pro', label: '1 Month of Pro Studio — Free! 🎁' },
    'PRO-MO-U141-EBZ4': { type: 'plan_month', plan: 'pro', label: '1 Month of Pro Studio — Free! 🎁' },
    'PRO-MO-2IFP-78EZ': { type: 'plan_month', plan: 'pro', label: '1 Month of Pro Studio — Free! 🎁' },
    'PRO-MO-937A-N0IU': { type: 'plan_month', plan: 'pro', label: '1 Month of Pro Studio — Free! 🎁' },
    'PRO-MO-TK7W-52E9': { type: 'plan_month', plan: 'pro', label: '1 Month of Pro Studio — Free! 🎁' },
    'PRO-MO-ZYQH-IYRM': { type: 'plan_month', plan: 'pro', label: '1 Month of Pro Studio — Free! 🎁' },
    'PRO-MO-M266-4VO5': { type: 'plan_month', plan: 'pro', label: '1 Month of Pro Studio — Free! 🎁' },
    'PRO-MO-GGXH-CLEW': { type: 'plan_month', plan: 'pro', label: '1 Month of Pro Studio — Free! 🎁' },
    'PRO-MO-RZEP-FZ17': { type: 'plan_month', plan: 'pro', label: '1 Month of Pro Studio — Free! 🎁' },
    'PRO-MO-K6TJ-Z2FT': { type: 'plan_month', plan: 'pro', label: '1 Month of Pro Studio — Free! 🎁' },
    'PRO-MO-PWCT-MYLP': { type: 'plan_month', plan: 'pro', label: '1 Month of Pro Studio — Free! 🎁' },
    'PRO-MO-WGX2-8PPX': { type: 'plan_month', plan: 'pro', label: '1 Month of Pro Studio — Free! 🎁' },
    'PRO-MO-PRZ0-ABTA': { type: 'plan_month', plan: 'pro', label: '1 Month of Pro Studio — Free! 🎁' },
    'PRO-MO-LTND-MM7O': { type: 'plan_month', plan: 'pro', label: '1 Month of Pro Studio — Free! 🎁' },
    'PRO-MO-ER6E-Q1ES': { type: 'plan_month', plan: 'pro', label: '1 Month of Pro Studio — Free! 🎁' },
    'PRO-MO-94ZD-1JZU': { type: 'plan_month', plan: 'pro', label: '1 Month of Pro Studio — Free! 🎁' },
    'PRO-MO-WSRZ-K7DV': { type: 'plan_month', plan: 'pro', label: '1 Month of Pro Studio — Free! 🎁' },
    'PRO-MO-FIO4-TXFD': { type: 'plan_month', plan: 'pro', label: '1 Month of Pro Studio — Free! 🎁' },
    'PRO-MO-1QAR-9088': { type: 'plan_month', plan: 'pro', label: '1 Month of Pro Studio — Free! 🎁' },
    'PRO-MO-ATL7-FVS2': { type: 'plan_month', plan: 'pro', label: '1 Month of Pro Studio — Free! 🎁' },
    'STU-MO-EVZ4-ICB6': { type: 'plan_month', plan: 'studio', label: '1 Month of Studio — Free! 🎁' },
    'STU-MO-ELY0-XLJR': { type: 'plan_month', plan: 'studio', label: '1 Month of Studio — Free! 🎁' },
    'STU-MO-3VZL-JLCZ': { type: 'plan_month', plan: 'studio', label: '1 Month of Studio — Free! 🎁' },
    'STU-MO-YD4N-CMHW': { type: 'plan_month', plan: 'studio', label: '1 Month of Studio — Free! 🎁' },
    'STU-MO-ER9X-VGJW': { type: 'plan_month', plan: 'studio', label: '1 Month of Studio — Free! 🎁' },
    'STU-MO-665K-XV77': { type: 'plan_month', plan: 'studio', label: '1 Month of Studio — Free! 🎁' },
    'STU-MO-8T0B-T1UE': { type: 'plan_month', plan: 'studio', label: '1 Month of Studio — Free! 🎁' },
    'STU-MO-91GX-W84J': { type: 'plan_month', plan: 'studio', label: '1 Month of Studio — Free! 🎁' },
    'STU-MO-U0LD-QRVM': { type: 'plan_month', plan: 'studio', label: '1 Month of Studio — Free! 🎁' },
    'STU-MO-0FN4-KX0Y': { type: 'plan_month', plan: 'studio', label: '1 Month of Studio — Free! 🎁' },
    'STU-MO-3W33-KNLA': { type: 'plan_month', plan: 'studio', label: '1 Month of Studio — Free! 🎁' },
    'STU-MO-GBNS-WXVH': { type: 'plan_month', plan: 'studio', label: '1 Month of Studio — Free! 🎁' },
    'STU-MO-RGG0-8PLN': { type: 'plan_month', plan: 'studio', label: '1 Month of Studio — Free! 🎁' },
    'STU-MO-5HUE-1OHS': { type: 'plan_month', plan: 'studio', label: '1 Month of Studio — Free! 🎁' },
    'STU-MO-4XHJ-M3PW': { type: 'plan_month', plan: 'studio', label: '1 Month of Studio — Free! 🎁' },
    'STU-MO-5AA6-7LI2': { type: 'plan_month', plan: 'studio', label: '1 Month of Studio — Free! 🎁' },
    'STU-MO-MYP4-IS1L': { type: 'plan_month', plan: 'studio', label: '1 Month of Studio — Free! 🎁' },
    'STU-MO-7W7U-WEBN': { type: 'plan_month', plan: 'studio', label: '1 Month of Studio — Free! 🎁' },
    'STU-MO-P5E5-GMAA': { type: 'plan_month', plan: 'studio', label: '1 Month of Studio — Free! 🎁' },
    'STU-MO-T47W-R4DP': { type: 'plan_month', plan: 'studio', label: '1 Month of Studio — Free! 🎁' },
    'STU-MO-12PO-0L80': { type: 'plan_month', plan: 'studio', label: '1 Month of Studio — Free! 🎁' },
    'STU-MO-CJPK-5RIN': { type: 'plan_month', plan: 'studio', label: '1 Month of Studio — Free! 🎁' },
    'STU-MO-RJIS-GN2Y': { type: 'plan_month', plan: 'studio', label: '1 Month of Studio — Free! 🎁' },
    'STU-MO-9RRN-OS6M': { type: 'plan_month', plan: 'studio', label: '1 Month of Studio — Free! 🎁' },
    'STU-MO-T982-T2IR': { type: 'plan_month', plan: 'studio', label: '1 Month of Studio — Free! 🎁' },
    'CRE-MO-UBVO-PRZF': { type: 'plan_month', plan: 'creator', label: '1 Month of Creator — Free! 🎁' },
    'CRE-MO-TYWH-TLR9': { type: 'plan_month', plan: 'creator', label: '1 Month of Creator — Free! 🎁' },
    'CRE-MO-0X63-H5T7': { type: 'plan_month', plan: 'creator', label: '1 Month of Creator — Free! 🎁' },
    'CRE-MO-803U-4Q1G': { type: 'plan_month', plan: 'creator', label: '1 Month of Creator — Free! 🎁' },
    'CRE-MO-SKET-SBPU': { type: 'plan_month', plan: 'creator', label: '1 Month of Creator — Free! 🎁' },
    'CRE-MO-HQW3-7F1B': { type: 'plan_month', plan: 'creator', label: '1 Month of Creator — Free! 🎁' },
    'CRE-MO-7DW2-P597': { type: 'plan_month', plan: 'creator', label: '1 Month of Creator — Free! 🎁' },
    'CRE-MO-UGB1-0LOG': { type: 'plan_month', plan: 'creator', label: '1 Month of Creator — Free! 🎁' },
    'CRE-MO-UTJC-XPRX': { type: 'plan_month', plan: 'creator', label: '1 Month of Creator — Free! 🎁' },
    'CRE-MO-JKZM-8OVP': { type: 'plan_month', plan: 'creator', label: '1 Month of Creator — Free! 🎁' },
    'CRE-MO-KQZB-OX68': { type: 'plan_month', plan: 'creator', label: '1 Month of Creator — Free! 🎁' },
    'CRE-MO-PHPF-4YJR': { type: 'plan_month', plan: 'creator', label: '1 Month of Creator — Free! 🎁' },
    'CRE-MO-JSBW-ERIX': { type: 'plan_month', plan: 'creator', label: '1 Month of Creator — Free! 🎁' },
    'CRE-MO-KGHY-ZRZR': { type: 'plan_month', plan: 'creator', label: '1 Month of Creator — Free! 🎁' },
    'CRE-MO-QBZF-M4SW': { type: 'plan_month', plan: 'creator', label: '1 Month of Creator — Free! 🎁' },
    'CRE-MO-08OA-MHS3': { type: 'plan_month', plan: 'creator', label: '1 Month of Creator — Free! 🎁' },
    'CRE-MO-D6JP-92JC': { type: 'plan_month', plan: 'creator', label: '1 Month of Creator — Free! 🎁' },
    'CRE-MO-M1XX-X240': { type: 'plan_month', plan: 'creator', label: '1 Month of Creator — Free! 🎁' },
    'CRE-MO-CWML-CCM4': { type: 'plan_month', plan: 'creator', label: '1 Month of Creator — Free! 🎁' },
    'CRE-MO-2YS0-2OW8': { type: 'plan_month', plan: 'creator', label: '1 Month of Creator — Free! 🎁' },
    'CRE-MO-A5XZ-5B4I': { type: 'plan_month', plan: 'creator', label: '1 Month of Creator — Free! 🎁' },
    'CRE-MO-QMOA-WG8Y': { type: 'plan_month', plan: 'creator', label: '1 Month of Creator — Free! 🎁' },
    'CRE-MO-HOUP-6RJ7': { type: 'plan_month', plan: 'creator', label: '1 Month of Creator — Free! 🎁' },
    'CRE-MO-OMMC-CYVI': { type: 'plan_month', plan: 'creator', label: '1 Month of Creator — Free! 🎁' },
    'CRE-MO-GJQX-VD80': { type: 'plan_month', plan: 'creator', label: '1 Month of Creator — Free! 🎁' },
    'GEN500-GISS-2P0S': { type: 'bonus_gens', amount: 500, label: '+500 Bonus Generations! 🚀' },
    'GEN500-EBJ7-BTTZ': { type: 'bonus_gens', amount: 500, label: '+500 Bonus Generations! 🚀' },
    'GEN500-KCYU-L0S6': { type: 'bonus_gens', amount: 500, label: '+500 Bonus Generations! 🚀' },
    'GEN500-ITTV-HF4B': { type: 'bonus_gens', amount: 500, label: '+500 Bonus Generations! 🚀' },
    'GEN500-Q201-I4L8': { type: 'bonus_gens', amount: 500, label: '+500 Bonus Generations! 🚀' },
    'GEN500-5K4T-W9UN': { type: 'bonus_gens', amount: 500, label: '+500 Bonus Generations! 🚀' },
    'GEN500-AWVR-8V2G': { type: 'bonus_gens', amount: 500, label: '+500 Bonus Generations! 🚀' },
    'GEN500-RRQ7-B89O': { type: 'bonus_gens', amount: 500, label: '+500 Bonus Generations! 🚀' },
    'GEN500-CG84-XXT0': { type: 'bonus_gens', amount: 500, label: '+500 Bonus Generations! 🚀' },
    'GEN500-4DDH-W455': { type: 'bonus_gens', amount: 500, label: '+500 Bonus Generations! 🚀' },
    'GEN500-1A48-TBOP': { type: 'bonus_gens', amount: 500, label: '+500 Bonus Generations! 🚀' },
    'GEN500-IN0J-0249': { type: 'bonus_gens', amount: 500, label: '+500 Bonus Generations! 🚀' },
    'GEN500-HUUV-L5RF': { type: 'bonus_gens', amount: 500, label: '+500 Bonus Generations! 🚀' },
    'GEN500-FSM3-69Y6': { type: 'bonus_gens', amount: 500, label: '+500 Bonus Generations! 🚀' },
    'GEN500-GE7C-NPDK': { type: 'bonus_gens', amount: 500, label: '+500 Bonus Generations! 🚀' },
    'GEN500-0E6L-U5E8': { type: 'bonus_gens', amount: 500, label: '+500 Bonus Generations! 🚀' },
    'GEN500-FISU-SP5B': { type: 'bonus_gens', amount: 500, label: '+500 Bonus Generations! 🚀' },
    'GEN500-F7QJ-8KLX': { type: 'bonus_gens', amount: 500, label: '+500 Bonus Generations! 🚀' },
    'GEN500-HGOB-HBV1': { type: 'bonus_gens', amount: 500, label: '+500 Bonus Generations! 🚀' },
    'GEN500-P94A-AL44': { type: 'bonus_gens', amount: 500, label: '+500 Bonus Generations! 🚀' },
    'GEN100-3V8F-BUUS': { type: 'bonus_gens', amount: 100, label: '+100 Bonus Generations! ⚡' },
    'GEN100-Z79C-6S0D': { type: 'bonus_gens', amount: 100, label: '+100 Bonus Generations! ⚡' },
    'GEN100-T4U7-6J3S': { type: 'bonus_gens', amount: 100, label: '+100 Bonus Generations! ⚡' },
    'GEN100-YYZJ-H94Q': { type: 'bonus_gens', amount: 100, label: '+100 Bonus Generations! ⚡' },
    'GEN100-J2DV-70MG': { type: 'bonus_gens', amount: 100, label: '+100 Bonus Generations! ⚡' },
    'GEN100-VKFF-XTX7': { type: 'bonus_gens', amount: 100, label: '+100 Bonus Generations! ⚡' },
    'GEN100-WSFZ-0VKC': { type: 'bonus_gens', amount: 100, label: '+100 Bonus Generations! ⚡' },
    'GEN100-RNAT-SP0I': { type: 'bonus_gens', amount: 100, label: '+100 Bonus Generations! ⚡' },
    'GEN100-WS6D-TMTM': { type: 'bonus_gens', amount: 100, label: '+100 Bonus Generations! ⚡' },
    'GEN100-Z5YE-9LV7': { type: 'bonus_gens', amount: 100, label: '+100 Bonus Generations! ⚡' },
    'GEN100-C7GZ-BSLJ': { type: 'bonus_gens', amount: 100, label: '+100 Bonus Generations! ⚡' },
    'GEN100-10PG-BXLY': { type: 'bonus_gens', amount: 100, label: '+100 Bonus Generations! ⚡' },
    'GEN100-PHSU-ELJQ': { type: 'bonus_gens', amount: 100, label: '+100 Bonus Generations! ⚡' },
    'GEN100-LQBT-TDAR': { type: 'bonus_gens', amount: 100, label: '+100 Bonus Generations! ⚡' },
    'GEN100-NRZB-WVT8': { type: 'bonus_gens', amount: 100, label: '+100 Bonus Generations! ⚡' },
    'GEN100-F5NO-LGK1': { type: 'bonus_gens', amount: 100, label: '+100 Bonus Generations! ⚡' },
    'GEN100-UUCC-00H0': { type: 'bonus_gens', amount: 100, label: '+100 Bonus Generations! ⚡' },
    'GEN100-R169-6KQ2': { type: 'bonus_gens', amount: 100, label: '+100 Bonus Generations! ⚡' },
    'GEN100-NPKL-2N3O': { type: 'bonus_gens', amount: 100, label: '+100 Bonus Generations! ⚡' },
    'GEN100-XKAW-CNBH': { type: 'bonus_gens', amount: 100, label: '+100 Bonus Generations! ⚡' },
  };

  function getUsedCodes() {
    try { return JSON.parse(localStorage.getItem('gf_used_codes') || '[]'); }
    catch(e) { return []; }
  }

  function markUsed(code) {
    const used = getUsedCodes();
    used.push(code.toUpperCase());
    localStorage.setItem('gf_used_codes', JSON.stringify(used));
  }

  async function redeem(rawCode) {
    const code = rawCode.trim().toUpperCase();
    if (!code) throw new Error('Please enter a code.');
    const usedCodes = getUsedCodes();
    if (usedCodes.includes(code)) throw new Error('You have already redeemed this code.');
    // Check static codes first, then dynamic gift codes
    let coupon = CODES[code];
    if (!coupon) {
      const dynamic = JSON.parse(localStorage.getItem('gf_dynamic_codes') || '{}');
      coupon = dynamic[code];
    }
    if (!coupon) throw new Error('Invalid code. Check the spelling and try again.');
    const profile = Auth.getProfile();
    if (!profile) throw new Error('Please sign in to redeem a code.');

    if (coupon.type === 'plan_forever' || coupon.type === 'plan_month') {
      const planOrder = ['free', 'creator', 'studio', 'pro'];
      const currentIdx = planOrder.indexOf(profile.plan || 'free');
      const newIdx = planOrder.indexOf(coupon.plan);
      const finalPlan = newIdx > currentIdx ? coupon.plan : profile.plan;
      await Auth.updatePlan(finalPlan);
      if (coupon.type === 'plan_month') {
        const expiry = new Date();
        expiry.setDate(expiry.getDate() + 30);
        localStorage.setItem('gf_plan_expiry', expiry.toISOString());
      } else {
        localStorage.removeItem('gf_plan_expiry');
      }
    } else if (coupon.type === 'bonus_gens') {
      const bonus = parseInt(localStorage.getItem('gf_bonus_gens') || '0');
      localStorage.setItem('gf_bonus_gens', String(bonus + coupon.amount));
    }

    markUsed(code);
    return coupon;
  }

  function getBonusGens() {
    return parseInt(localStorage.getItem('gf_bonus_gens') || '0');
  }

  function checkExpiry() {
    const expiry = localStorage.getItem('gf_plan_expiry');
    if (!expiry) return;
    if (new Date() > new Date(expiry)) {
      Auth.updatePlan('free');
      localStorage.removeItem('gf_plan_expiry');
    }
  }

  return { redeem, getBonusGens, checkExpiry, CODES };
})();
