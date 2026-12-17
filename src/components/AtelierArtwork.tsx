import React from 'react';

interface PaletteSpec {
  wallTop: string;
  wallBottom: string;
  floor: string;
  floorLine: string;
  primary: string;
  secondary: string;
  accent: string;
  trim: string;
  lightGlow: string;
  moodLabel: string;
  kind:
    | 'living'
    | 'bedroom'
    | 'kitchen'
    | 'bathroom'
    | 'dining'
    | 'balcony'
    | 'office'
    | 'wardrobe'
    | 'kids'
    | 'pooja'
    | 'complete_home'
    | 'sofa'
    | 'sectional'
    | 'bed'
    | 'wardrobe_unit'
    | 'dining_set'
    | 'coffee_table'
    | 'accent_chair'
    | 'side_table'
    | 'tv_unit'
    | 'kitchen_cabinet'
    | 'kitchen_jars'
    | 'kitchen_masala'
    | 'pendant'
    | 'table_lamp'
    | 'floor_lamp'
    | 'rug'
    | 'curtain'
    | 'blind'
    | 'wall_art'
    | 'mirror'
    | 'vase'
    | 'planter'
    | 'cushion'
    | 'shelf'
    | 'vanity'
    | 'mandir';
}

const ARTWORK_SPECS: Record<string, PaletteSpec> = {
  // ---- INTERIOR DESIGNS ----
  'atelier://design/des_liv_grey_white': {
    wallTop: '#F4F5F6',
    wallBottom: '#E6E8EB',
    floor: '#D2CCC4',
    floorLine: '#B8B1A8',
    primary: '#7D848B',
    secondary: '#FFFFFF',
    accent: '#2F353B',
    trim: '#A8B0B8',
    lightGlow: '#FFFFFF',
    moodLabel: 'Slate Grey & Pure White',
    kind: 'living',
  },
  'atelier://design/des_liv_navy': {
    wallTop: '#EDEAE2',
    wallBottom: '#DDD7CB',
    floor: '#A8825E',
    floorLine: '#8D6745',
    primary: '#193152',
    secondary: '#F5F2EB',
    accent: '#C99A42',
    trim: '#284975',
    lightGlow: '#FFF2CC',
    moodLabel: 'Navy Blue & Warm Brass',
    kind: 'living',
  },
  'atelier://design/des_liv_black_walnut': {
    wallTop: '#242220',
    wallBottom: '#161412',
    floor: '#4A3426',
    floorLine: '#342318',
    primary: '#1E1E1E',
    secondary: '#7C5438',
    accent: '#D4AA56',
    trim: '#9B704E',
    lightGlow: '#FFE1A1',
    moodLabel: 'Matte Black & American Walnut',
    kind: 'living',
  },
  'atelier://design/des_bed_soft_pink': {
    wallTop: '#FBF2F3',
    wallBottom: '#F2E1E4',
    floor: '#E5D3C6',
    floorLine: '#CEB8A8',
    primary: '#E4A8B4',
    secondary: '#FFFDFD',
    accent: '#C99A42',
    trim: '#D18796',
    lightGlow: '#FFF5EA',
    moodLabel: 'Blush Pink & Crisp White',
    kind: 'bedroom',
  },
  'atelier://design/des_bed_beige_min': {
    wallTop: '#F6EFE6',
    wallBottom: '#EADCCB',
    floor: '#D8C2A8',
    floorLine: '#BFA78A',
    primary: '#D9C8B4',
    secondary: '#FAF6F0',
    accent: '#8E7358',
    trim: '#B89E82',
    lightGlow: '#FFF7E6',
    moodLabel: 'Beige Limewash & Travertine',
    kind: 'bedroom',
  },
  'atelier://design/des_bed_warm_wood': {
    wallTop: '#F3ECE2',
    wallBottom: '#E3D5C3',
    floor: '#A87449',
    floorLine: '#875933',
    primary: '#9A5B32',
    secondary: '#F5EFE6',
    accent: '#C46D45',
    trim: '#6E3E1F',
    lightGlow: '#FFE7BD',
    moodLabel: 'Warm Burma Teak & Terracotta',
    kind: 'bedroom',
  },
  'atelier://design/des_bed_black_gold': {
    wallTop: '#1D1D20',
    wallBottom: '#111113',
    floor: '#322B26',
    floorLine: '#211C18',
    primary: '#242428',
    secondary: '#EAE4D7',
    accent: '#D9AE57',
    trim: '#B68934',
    lightGlow: '#FFDF91',
    moodLabel: 'Obsidian Noir & Brushed Gold',
    kind: 'bedroom',
  },
  'atelier://design/des_bed_lavender': {
    wallTop: '#F4EFFA',
    wallBottom: '#E6DCF3',
    floor: '#DDD2CC',
    floorLine: '#C4B6AE',
    primary: '#B29AD1',
    secondary: '#FCF9FF',
    accent: '#C9A55A',
    trim: '#8E72B3',
    lightGlow: '#FAF0FF',
    moodLabel: 'Lavender Mist & Cream',
    kind: 'bedroom',
  },
  'atelier://design/des_bed_japandi': {
    wallTop: '#F4EFE7',
    wallBottom: '#E8DFD1',
    floor: '#CEB492',
    floorLine: '#B39774',
    primary: '#C7A67B',
    secondary: '#F8F5EE',
    accent: '#4E5847',
    trim: '#8A6C48',
    lightGlow: '#FFF4D9',
    moodLabel: 'Japandi Light Ash & Wabi-Sabi',
    kind: 'bedroom',
  },
  'atelier://design/des_kit_matte_black': {
    wallTop: '#26282A',
    wallBottom: '#181A1C',
    floor: '#3D3D40',
    floorLine: '#2B2B2E',
    primary: '#161719',
    secondary: '#C9C4BA',
    accent: '#D89E4A',
    trim: '#57595D',
    lightGlow: '#FFD99E',
    moodLabel: 'Matte Black & Smoked Quartz',
    kind: 'kitchen',
  },
  'atelier://design/des_kit_scand_wood': {
    wallTop: '#F8F8F5',
    wallBottom: '#ECECE6',
    floor: '#DFC7A7',
    floorLine: '#C6AC8A',
    primary: '#D2A679',
    secondary: '#FFFFFF',
    accent: '#5B7065',
    trim: '#B68657',
    lightGlow: '#FFFDF5',
    moodLabel: 'Nordic Birch & White Matte',
    kind: 'kitchen',
  },
  'atelier://design/des_kit_navy_white': {
    wallTop: '#F7F8FA',
    wallBottom: '#EAECEF',
    floor: '#C9B399',
    floorLine: '#B0997E',
    primary: '#1C3B63',
    secondary: '#FFFFFF',
    accent: '#C99A42',
    trim: '#2D5282',
    lightGlow: '#FFF9E8',
    moodLabel: 'Navy Shaker & White Quartz',
    kind: 'kitchen',
  },
  'atelier://design/des_kit_cream_gold': {
    wallTop: '#FAF4EA',
    wallBottom: '#F0E4D1',
    floor: '#DECBB2',
    floorLine: '#C6B094',
    primary: '#EFE2CD',
    secondary: '#FCF9F3',
    accent: '#C99A42',
    trim: '#B89D7A',
    lightGlow: '#FFF3D4',
    moodLabel: 'Cream Moulded & Champagne Gold',
    kind: 'kitchen',
  },
  'atelier://design/des_kit_industrial': {
    wallTop: '#7B4636',
    wallBottom: '#5B3226',
    floor: '#55585A',
    floorLine: '#3F4143',
    primary: '#2A2D30',
    secondary: '#9E613B',
    accent: '#E2A44C',
    trim: '#181A1C',
    lightGlow: '#FFCA7A',
    moodLabel: 'Exposed Brick & Smoked Steel',
    kind: 'kitchen',
  },
  'atelier://design/des_bath_beige_spa': {
    wallTop: '#EFE3D3',
    wallBottom: '#DFCEB7',
    floor: '#D4BFA4',
    floorLine: '#BC9F7E',
    primary: '#E6D6C2',
    secondary: '#FAF5EE',
    accent: '#B58D56',
    trim: '#9F805E',
    lightGlow: '#FFF3DA',
    moodLabel: 'Travertine Beige Spa Sanctuary',
    kind: 'bathroom',
  },
  'atelier://design/des_bath_modern_black': {
    wallTop: '#242628',
    wallBottom: '#151618',
    floor: '#2E3033',
    floorLine: '#1B1C1E',
    primary: '#17181A',
    secondary: '#D9D6D0',
    accent: '#D4A553',
    trim: '#46494D',
    lightGlow: '#FFE6B3',
    moodLabel: 'Matte Black Stone & Warm Halo',
    kind: 'bathroom',
  },
  'atelier://design/des_bath_wood_stone': {
    wallTop: '#EAE4DA',
    wallBottom: '#D6CCBD',
    floor: '#9C8E7E',
    floorLine: '#807364',
    primary: '#A8764C',
    secondary: '#F7F4EE',
    accent: '#546E57',
    trim: '#754F30',
    lightGlow: '#FFF7DF',
    moodLabel: 'Warm Cedar Wood & River Stone',
    kind: 'bathroom',
  },
  'atelier://design/des_dining_coastal': {
    wallTop: '#EFF4F7',
    wallBottom: '#DDE8EF',
    floor: '#D5C2A9',
    floorLine: '#BCA588',
    primary: '#4D7896',
    secondary: '#FAF8F4',
    accent: '#C69D63',
    trim: '#2F5670',
    lightGlow: '#FFFDF7',
    moodLabel: 'Coastal Blue, Driftwood & Rattan',
    kind: 'dining',
  },
  'atelier://design/des_balcony_terracotta': {
    wallTop: '#FCE8D5',
    wallBottom: '#F4C9A7',
    floor: '#B96446',
    floorLine: '#944C32',
    primary: '#C46D48',
    secondary: '#F5EAD9',
    accent: '#4F6B4E',
    trim: '#7D422B',
    lightGlow: '#FFE1A3',
    moodLabel: 'Terracotta Deck & Olive Foliage',
    kind: 'balcony',
  },
  'atelier://design/des_office_rustic': {
    wallTop: '#E8DFD3',
    wallBottom: '#D5C7B6',
    floor: '#7D5438',
    floorLine: '#5E3D26',
    primary: '#8A522E',
    secondary: '#3A2A20',
    accent: '#C99A42',
    trim: '#4F311D',
    lightGlow: '#FFE4A8',
    moodLabel: 'Rustic Oak & Saddle Leather',
    kind: 'office',
  },
  'atelier://design/des_wardrobe_ivory': {
    wallTop: '#F5EFE6',
    wallBottom: '#E7DDD0',
    floor: '#C9B39A',
    floorLine: '#B0997D',
    primary: '#EAE0D2',
    secondary: '#FCF9F4',
    accent: '#C99A42',
    trim: '#8A6F52',
    lightGlow: '#FFF6DB',
    moodLabel: 'Champagne Ivory Walk-In Suite',
    kind: 'wardrobe',
  },
  'atelier://design/des_kids_pastel': {
    wallTop: '#F4F7F9',
    wallBottom: '#E5EEF3',
    floor: '#DFCAAE',
    floorLine: '#C6AE8F',
    primary: '#8AB0AB',
    secondary: '#F3B8B2',
    accent: '#E3B75E',
    trim: '#62837F',
    lightGlow: '#FFF9E8',
    moodLabel: 'Soft Sage, Peach & Birchwood',
    kind: 'kids',
  },
  'atelier://design/des_pooja_serenity': {
    wallTop: '#FAF3E6',
    wallBottom: '#EFE0C4',
    floor: '#F7F4EE',
    floorLine: '#D6CCB9',
    primary: '#7A4322',
    secondary: '#FFFDF8',
    accent: '#D8A236',
    trim: '#522911',
    lightGlow: '#FFD978',
    moodLabel: 'Burma Teak, Makrana Marble & Brass',
    kind: 'pooja',
  },
  'atelier://design/des_complete_home_3bhk': {
    wallTop: '#F3ECE2',
    wallBottom: '#E2D6C5',
    floor: '#B68F68',
    floorLine: '#97724D',
    primary: '#243C5A',
    secondary: '#FBF8F2',
    accent: '#C99A42',
    trim: '#6A4D35',
    lightGlow: '#FFF3D1',
    moodLabel: 'Cohesive Full-Home Warm Neutral & Navy',
    kind: 'complete_home',
  },

  // ---- PRODUCTS ----
  'atelier://product/prod_sofa_beige_curved': {
    wallTop: '#F7F3EC',
    wallBottom: '#EAE2D6',
    floor: '#DFD4C3',
    floorLine: '#C8BA9F',
    primary: '#E8DFCF',
    secondary: '#D4C6B0',
    accent: '#C59A4B',
    trim: '#8B7355',
    lightGlow: '#FFFFFF',
    moodLabel: 'Ivory Bouclé Curved Sectional',
    kind: 'sectional',
  },
  'atelier://product/prod_sofa_terracotta_3str': {
    wallTop: '#F5EFE8',
    wallBottom: '#E7DDD2',
    floor: '#D8C2A8',
    floorLine: '#BFAA91',
    primary: '#BD5D40',
    secondary: '#D97B5D',
    accent: '#8B5A3C',
    trim: '#6A3826',
    lightGlow: '#FFF6E9',
    moodLabel: 'Terracotta Belgian Linen Sofa',
    kind: 'sofa',
  },
  'atelier://product/prod_sofa_grey_2str': {
    wallTop: '#F3F4F6',
    wallBottom: '#E5E7EB',
    floor: '#D6D3CE',
    floorLine: '#BCBAB4',
    primary: '#646C74',
    secondary: '#879099',
    accent: '#1F2937',
    trim: '#374151',
    lightGlow: '#FFFFFF',
    moodLabel: 'Slate Grey Minimalist 2-Seater',
    kind: 'sofa',
  },
  'atelier://product/prod_bed_navy_royal': {
    wallTop: '#F4F1EA',
    wallBottom: '#E5DFD3',
    floor: '#C2A382',
    floorLine: '#A68766',
    primary: '#1A3254',
    secondary: '#FFFFFF',
    accent: '#C99A42',
    trim: '#6B4830',
    lightGlow: '#FFF4D9',
    moodLabel: 'Royal Navy Velvet King Bed',
    kind: 'bed',
  },
  'atelier://product/prod_bed_japandi_ash': {
    wallTop: '#F6F2EA',
    wallBottom: '#EAE2D5',
    floor: '#D8C3A5',
    floorLine: '#BFA788',
    primary: '#C49F73',
    secondary: '#FBF9F4',
    accent: '#5E6856',
    trim: '#8C6B43',
    lightGlow: '#FFF8EA',
    moodLabel: 'Natural Ash Japandi Platform Bed',
    kind: 'bed',
  },
  'atelier://product/prod_bed_blush_boucle': {
    wallTop: '#FBF4F6',
    wallBottom: '#F2E4E8',
    floor: '#E5D5CB',
    floorLine: '#CEBCB0',
    primary: '#E6AEBA',
    secondary: '#FFFDFE',
    accent: '#C99A42',
    trim: '#C98A99',
    lightGlow: '#FFF5F0',
    moodLabel: 'Soft Pink Bouclé Headboard Bed',
    kind: 'bed',
  },
  'atelier://product/prod_bed_black_gold': {
    wallTop: '#242528',
    wallBottom: '#17181A',
    floor: '#3B342E',
    floorLine: '#27221E',
    primary: '#1E1F22',
    secondary: '#EDE8DF',
    accent: '#D8AB54',
    trim: '#B68A35',
    lightGlow: '#FFE1A3',
    moodLabel: 'Obsidian & Gold King Suite Bed',
    kind: 'bed',
  },
  'atelier://product/prod_wardrobe_ivory_mirror': {
    wallTop: '#F6F1E9',
    wallBottom: '#EAE1D4',
    floor: '#D5C2AC',
    floorLine: '#BBA68E',
    primary: '#EFE6D8',
    secondary: '#D8D4CE',
    accent: '#C99A42',
    trim: '#B59E84',
    lightGlow: '#FFFDF8',
    moodLabel: 'Warm Ivory 3-Door Mirror Wardrobe',
    kind: 'wardrobe_unit',
  },
  'atelier://product/prod_wardrobe_nordic_ash': {
    wallTop: '#F6F7F5',
    wallBottom: '#E9ECE8',
    floor: '#DEC8AC',
    floorLine: '#C4AC8E',
    primary: '#CFA87E',
    secondary: '#FAF9F6',
    accent: '#4F5D52',
    trim: '#9A744B',
    lightGlow: '#FFFFFF',
    moodLabel: 'Nordic Ash Louvered Wardrobe',
    kind: 'wardrobe_unit',
  },
  'atelier://product/prod_dining_scandi_oak': {
    wallTop: '#F8F7F4',
    wallBottom: '#ECEAE3',
    floor: '#DFCAAE',
    floorLine: '#C4AC8D',
    primary: '#D4AC7D',
    secondary: '#F6F3EC',
    accent: '#4A5D4E',
    trim: '#A67C4E',
    lightGlow: '#FFFFFF',
    moodLabel: 'Pale Oak 6-Seater Wishbone Dining',
    kind: 'dining_set',
  },
  'atelier://product/prod_coffee_travertine': {
    wallTop: '#F5EFE7',
    wallBottom: '#EAE0D2',
    floor: '#D9C7B0',
    floorLine: '#C0AC92',
    primary: '#E6D8C5',
    secondary: '#D2BFA6',
    accent: '#9A7C58',
    trim: '#BDA88E',
    lightGlow: '#FFFBF2',
    moodLabel: 'Fluted Travertine Marble Table',
    kind: 'coffee_table',
  },
  'atelier://product/prod_coffee_nesting_black': {
    wallTop: '#F2F3F5',
    wallBottom: '#E3E5E9',
    floor: '#CCC9C2',
    floorLine: '#B2AEA6',
    primary: '#212326',
    secondary: '#D8E3E8',
    accent: '#C99A42',
    trim: '#111214',
    lightGlow: '#FFFFFF',
    moodLabel: 'Matte Black & Glass Nesting Tables',
    kind: 'coffee_table',
  },
  'atelier://product/prod_chair_woven_cane': {
    wallTop: '#F6EFE6',
    wallBottom: '#EADCCB',
    floor: '#D6BE9F',
    floorLine: '#BCA282',
    primary: '#C4925E',
    secondary: '#E3CCA8',
    accent: '#4F6649',
    trim: '#8A5D33',
    lightGlow: '#FFF8E8',
    moodLabel: 'Woven Cane & Solid Teak Lounge Chair',
    kind: 'accent_chair',
  },
  'atelier://product/prod_chair_royal_blue': {
    wallTop: '#F5F2EB',
    wallBottom: '#EAE3D7',
    floor: '#C9B299',
    floorLine: '#AE957C',
    primary: '#1B3D6E',
    secondary: '#2B5694',
    accent: '#C99A42',
    trim: '#9A7632',
    lightGlow: '#FFF9EC',
    moodLabel: 'Royal Blue Velvet Swivel Chair',
    kind: 'accent_chair',
  },
  'atelier://product/prod_chair_cream_boucle': {
    wallTop: '#F7F4EE',
    wallBottom: '#EBE5DB',
    floor: '#D5C6B4',
    floorLine: '#BCAB97',
    primary: '#F2EBE0',
    secondary: '#DFD5C5',
    accent: '#C49A4B',
    trim: '#A68D6A',
    lightGlow: '#FFFFFF',
    moodLabel: 'Cream Bouclé Sculptural Armchair',
    kind: 'accent_chair',
  },
  'atelier://product/prod_side_travertine': {
    wallTop: '#F6F1EA',
    wallBottom: '#EAE0D4',
    floor: '#D8C5AE',
    floorLine: '#BEAA92',
    primary: '#E5D6C3',
    secondary: '#CEBC9F',
    accent: '#C99A42',
    trim: '#9E8566',
    lightGlow: '#FFFDF7',
    moodLabel: 'Travertine & Brass Side Table',
    kind: 'side_table',
  },
  'atelier://product/prod_side_walnut_c': {
    wallTop: '#F4F1EC',
    wallBottom: '#E7E1D8',
    floor: '#CEBAA4',
    floorLine: '#B39F88',
    primary: '#6B462D',
    secondary: '#8A5E3F',
    accent: '#1E1F21',
    trim: '#4A2F1C',
    lightGlow: '#FFF8ED',
    moodLabel: 'Walnut C-Shape Sofa Side Table',
    kind: 'side_table',
  },
  'atelier://product/prod_tv_walnut_floating': {
    wallTop: '#F1EFEA',
    wallBottom: '#E2DFD7',
    floor: '#C6B39F',
    floorLine: '#AC9984',
    primary: '#68432C',
    secondary: '#222426',
    accent: '#C99A42',
    trim: '#462B1A',
    lightGlow: '#FFEBC4',
    moodLabel: 'Floating Walnut & Matte Slate TV Unit',
    kind: 'tv_unit',
  },
  'atelier://product/prod_tv_scandi_cane': {
    wallTop: '#F7F6F2',
    wallBottom: '#ECEAE3',
    floor: '#DBC5AA',
    floorLine: '#C0A98D',
    primary: '#D2AC80',
    secondary: '#E6D4B8',
    accent: '#3F4A40',
    trim: '#A37C50',
    lightGlow: '#FFFFFF',
    moodLabel: 'Light Ash & Cane Media Console',
    kind: 'tv_unit',
  },
  'atelier://product/prod_cabinet_carrara_oak': {
    wallTop: '#F8F9FA',
    wallBottom: '#EBEEF1',
    floor: '#D9C7B0',
    floorLine: '#C0AD95',
    primary: '#FFFFFF',
    secondary: '#C79663',
    accent: '#C99A42',
    trim: '#9C7144',
    lightGlow: '#FFFFFF',
    moodLabel: 'Carrara Marble & Fluted Oak Kitchen',
    kind: 'kitchen_cabinet',
  },
  'atelier://product/prod_cabinet_matte_black': {
    wallTop: '#EDEDEA',
    wallBottom: '#DCDCD7',
    floor: '#56585C',
    floorLine: '#404245',
    primary: '#1C1D20',
    secondary: '#D4CFC7',
    accent: '#D29B47',
    trim: '#3D3F44',
    lightGlow: '#FFE3B0',
    moodLabel: 'Matte Black Handleless Kitchen',
    kind: 'kitchen_cabinet',
  },
  'atelier://product/prod_cabinet_sage_shaker': {
    wallTop: '#F7F5F0',
    wallBottom: '#EAE6DD',
    floor: '#D9C3A8',
    floorLine: '#BFAA8E',
    primary: '#7D917B',
    secondary: '#FAF8F3',
    accent: '#C49A45',
    trim: '#5C6E5A',
    lightGlow: '#FFFDF5',
    moodLabel: 'Sage Green Shaker Cabinetry',
    kind: 'kitchen_cabinet',
  },
  'atelier://product/prod_kitchen_jars_glass': {
    wallTop: '#F6F3EE',
    wallBottom: '#EAE3D8',
    floor: '#DFD7CD',
    floorLine: '#C7BEB2',
    primary: '#DCE7EA',
    secondary: '#F5EFE6',
    accent: '#C99A42',
    trim: '#967232',
    lightGlow: '#FFFFFF',
    moodLabel: 'Borosilicate & Brass Pantry Jars',
    kind: 'kitchen_jars',
  },
  'atelier://product/prod_kitchen_acacia_masala': {
    wallTop: '#F6F0E8',
    wallBottom: '#E9DDD0',
    floor: '#D4BEA4',
    floorLine: '#BAA388',
    primary: '#8E5A36',
    secondary: '#B37B4E',
    accent: '#D8A84E',
    trim: '#5D3820',
    lightGlow: '#FFF7E6',
    moodLabel: 'Handcrafted Acacia Masala Box',
    kind: 'kitchen_masala',
  },
  'atelier://product/prod_pendant_nordic_white': {
    wallTop: '#F5F6F7',
    wallBottom: '#E7E9EC',
    floor: '#DCD8D2',
    floorLine: '#C2BEB8',
    primary: '#FFFFFF',
    secondary: '#E2E4E6',
    accent: '#C99A42',
    trim: '#B8B8B8',
    lightGlow: '#FFF3C4',
    moodLabel: 'Matte White Dome Island Pendant',
    kind: 'pendant',
  },
  'atelier://product/prod_pendant_industrial_cage': {
    wallTop: '#2E3033',
    wallBottom: '#1F2022',
    floor: '#423E3B',
    floorLine: '#2E2B29',
    primary: '#191A1C',
    secondary: '#52555A',
    accent: '#FFB85C',
    trim: '#323438',
    lightGlow: '#FFC978',
    moodLabel: 'Industrial Black Wire Edison Pendant',
    kind: 'pendant',
  },
  'atelier://product/prod_lamp_ivory_ceramic': {
    wallTop: '#F6F1EA',
    wallBottom: '#EAE0D3',
    floor: '#D7C4AD',
    floorLine: '#BDAA92',
    primary: '#E8E0D4',
    secondary: '#FAF6EE',
    accent: '#C99A42',
    trim: '#B6A896',
    lightGlow: '#FFE6A8',
    moodLabel: 'Textured Ivory Ceramic Table Lamp',
    kind: 'table_lamp',
  },
  'atelier://product/prod_lamp_lavender_pleated': {
    wallTop: '#F6F1FA',
    wallBottom: '#E9DEF2',
    floor: '#DED3D8',
    floorLine: '#C4B7BD',
    primary: '#A88EC9',
    secondary: '#FBF8FE',
    accent: '#C99A42',
    trim: '#7D639E',
    lightGlow: '#FFECC2',
    moodLabel: 'Lavender Pleated Ceramic Lamp',
    kind: 'table_lamp',
  },
  'atelier://product/prod_lamp_matte_mushroom': {
    wallTop: '#F1F2F4',
    wallBottom: '#E2E4E8',
    floor: '#C9C7C2',
    floorLine: '#B0AEA9',
    primary: '#222428',
    secondary: '#3E4147',
    accent: '#FFE19E',
    trim: '#111214',
    lightGlow: '#FFE4A3',
    moodLabel: 'Matte Black Mushroom Desk Lamp',
    kind: 'table_lamp',
  },
  'atelier://product/prod_floorlamp_brass_arch': {
    wallTop: '#F5EFE6',
    wallBottom: '#E7DDD0',
    floor: '#D5C2AA',
    floorLine: '#BCA88E',
    primary: '#C99A42',
    secondary: '#F5EBD8',
    accent: '#8D6E3B',
    trim: '#A87D32',
    lightGlow: '#FFE7AD',
    moodLabel: 'Arched Brushed Brass Floor Lamp',
    kind: 'floor_lamp',
  },
  'atelier://product/prod_floorlamp_akari_paper': {
    wallTop: '#F4EFE7',
    wallBottom: '#E6DDD0',
    floor: '#CEB493',
    floorLine: '#B49A79',
    primary: '#FBF6E8',
    secondary: '#EFE3C8',
    accent: '#6B4E34',
    trim: '#4A3420',
    lightGlow: '#FFE39E',
    moodLabel: 'Rice Paper & Timber Tripod Lamp',
    kind: 'floor_lamp',
  },
  'atelier://product/prod_rug_oatmeal_wool': {
    wallTop: '#F5F1EB',
    wallBottom: '#E8E1D6',
    floor: '#D8C5AF',
    floorLine: '#BFA992',
    primary: '#EAE1D2',
    secondary: '#D4C7B2',
    accent: '#8E7962',
    trim: '#C2B39C',
    lightGlow: '#FFFFFF',
    moodLabel: 'Handwoven Oatmeal Wool Rug',
    kind: 'rug',
  },
  'atelier://product/prod_rug_terracotta_kilim': {
    wallTop: '#F5ECE4',
    wallBottom: '#E8D9CC',
    floor: '#CEB296',
    floorLine: '#B4977A',
    primary: '#B85B3E',
    secondary: '#F3E7D8',
    accent: '#3A4A42',
    trim: '#873E28',
    lightGlow: '#FFF7EB',
    moodLabel: 'Terracotta Geometric Kilim Dhurrie',
    kind: 'rug',
  },
  'atelier://product/prod_rug_indigo_runner': {
    wallTop: '#F3F5F8',
    wallBottom: '#E4E9F0',
    floor: '#D4C2AB',
    floorLine: '#BAA68D',
    primary: '#23426B',
    secondary: '#F5F3EE',
    accent: '#C99A42',
    trim: '#162C4A',
    lightGlow: '#FFFFFF',
    moodLabel: 'Indigo & Ivory Cotton Runner',
    kind: 'rug',
  },
  'atelier://product/prod_curtain_sand_sheer': {
    wallTop: '#F6F1EA',
    wallBottom: '#EBE2D6',
    floor: '#D7C3AA',
    floorLine: '#BEA88E',
    primary: '#E6DAC8',
    secondary: '#FBF8F3',
    accent: '#C99A42',
    trim: '#B8A890',
    lightGlow: '#FFFDF5',
    moodLabel: 'Sheer Sand Belgian Flax Curtains',
    kind: 'curtain',
  },
  'atelier://product/prod_curtain_blush_blackout': {
    wallTop: '#FAF2F4',
    wallBottom: '#F0E2E6',
    floor: '#DFCEC4',
    floorLine: '#C6B4A9',
    primary: '#DF9FAD',
    secondary: '#F6D6DD',
    accent: '#C99A42',
    trim: '#BA7585',
    lightGlow: '#FFF8F9',
    moodLabel: 'Blush Pink Blackout Cotton Drapery',
    kind: 'curtain',
  },
  'atelier://product/prod_blind_bamboo_roman': {
    wallTop: '#F5EFE7',
    wallBottom: '#E9DFD2',
    floor: '#D5BFA4',
    floorLine: '#BBA488',
    primary: '#C79F6A',
    secondary: '#E2C598',
    accent: '#546950',
    trim: '#8E6939',
    lightGlow: '#FFF8E6',
    moodLabel: 'Natural Woven Bamboo Roman Blind',
    kind: 'blind',
  },
  'atelier://product/prod_art_beige_relief': {
    wallTop: '#F4EDE4',
    wallBottom: '#E6DBD0',
    floor: '#D8C5B0',
    floorLine: '#BFA992',
    primary: '#EFE6DA',
    secondary: '#D2C0AA',
    accent: '#B38E58',
    trim: '#8E7354',
    lightGlow: '#FFFFFF',
    moodLabel: 'Textured Plaster Beige Relief Triptych',
    kind: 'wall_art',
  },
  'atelier://product/prod_art_navy_gold': {
    wallTop: '#F4F2ED',
    wallBottom: '#E5E1D8',
    floor: '#CDBAA5',
    floorLine: '#B39F88',
    primary: '#193254',
    secondary: '#2D5282',
    accent: '#D8AD54',
    trim: '#A67C32',
    lightGlow: '#FFF8E3',
    moodLabel: 'Navy & Gold Leaf Framed Canvas',
    kind: 'wall_art',
  },
  'atelier://product/prod_mirror_backlit_arch': {
    wallTop: '#EBE4DA',
    wallBottom: '#DCD2C5',
    floor: '#C9B9A6',
    floorLine: '#AF9E8A',
    primary: '#E6EDF2',
    secondary: '#FAF8F4',
    accent: '#C99A42',
    trim: '#A88238',
    lightGlow: '#FFE39E',
    moodLabel: 'Backlit Arched Halo Brass Mirror',
    kind: 'mirror',
  },
  'atelier://product/prod_mirror_sunburst_brass': {
    wallTop: '#F5EFE7',
    wallBottom: '#E7DDD0',
    floor: '#CEBAA2',
    floorLine: '#B39E84',
    primary: '#C99A42',
    secondary: '#E8EDF0',
    accent: '#E8C77E',
    trim: '#9A7026',
    lightGlow: '#FFF2CC',
    moodLabel: 'Antique Gold Sunburst Mirror',
    kind: 'mirror',
  },
  'atelier://product/prod_vase_terracotta_amphora': {
    wallTop: '#F5EDE4',
    wallBottom: '#E8DBD0',
    floor: '#D6BEA4',
    floorLine: '#BCA287',
    primary: '#B85E42',
    secondary: '#D48063',
    accent: '#54684B',
    trim: '#823D28',
    lightGlow: '#FFF8EE',
    moodLabel: 'Hand-Thrown Terracotta Amphora Duo',
    kind: 'vase',
  },
  'atelier://product/prod_vase_fluted_white': {
    wallTop: '#F2F3F4',
    wallBottom: '#E5E7E9',
    floor: '#D5D2CD',
    floorLine: '#BBB8B2',
    primary: '#FFFFFF',
    secondary: '#E8E6E1',
    accent: '#C8B08A',
    trim: '#CECBC5',
    lightGlow: '#FFFFFF',
    moodLabel: 'Fluted Matte White Pampas Vase',
    kind: 'vase',
  },
  'atelier://product/prod_planter_olive_cement': {
    wallTop: '#F5F1EB',
    wallBottom: '#E8E1D7',
    floor: '#D5C3AD',
    floorLine: '#BBA890',
    primary: '#9A9B96',
    secondary: '#5B6E4B',
    accent: '#7D9268',
    trim: '#70716C',
    lightGlow: '#FFFDF7',
    moodLabel: 'Mediterranean Olive Tree in Stone Planter',
    kind: 'planter',
  },
  'atelier://product/prod_cushion_oatmeal_throw': {
    wallTop: '#F5EFE7',
    wallBottom: '#E8DFD3',
    floor: '#D5C2AC',
    floorLine: '#BBA68E',
    primary: '#E5D8C5',
    secondary: '#C9B396',
    accent: '#8D7254',
    trim: '#B29B7E',
    lightGlow: '#FFFFFF',
    moodLabel: 'Oatmeal Waffle Throw & Beige Cushions',
    kind: 'cushion',
  },
  'atelier://product/prod_cushion_pink_lavender': {
    wallTop: '#FAF3F7',
    wallBottom: '#EFE4EC',
    floor: '#E1D2D8',
    floorLine: '#C7B6BD',
    primary: '#E3A4B3',
    secondary: '#B69CD4',
    accent: '#C99A42',
    trim: '#9A78BA',
    lightGlow: '#FFF7FA',
    moodLabel: 'Blush Pink & Lavender Velvet Cushions',
    kind: 'cushion',
  },
  'atelier://product/prod_cushion_indigo_block': {
    wallTop: '#F3F5F8',
    wallBottom: '#E4E8EE',
    floor: '#D3C3B0',
    floorLine: '#B9A792',
    primary: '#22416A',
    secondary: '#F7F4EC',
    accent: '#597CA8',
    trim: '#162A47',
    lightGlow: '#FFFFFF',
    moodLabel: 'Jaipur Indigo Block-Print Cushions',
    kind: 'cushion',
  },
  'atelier://product/prod_shelf_ladder_bookcase': {
    wallTop: '#F6F4EF',
    wallBottom: '#E9E5DD',
    floor: '#D6C3AC',
    floorLine: '#BCA88F',
    primary: '#A87446',
    secondary: '#FFFFFF',
    accent: '#4F6652',
    trim: '#754C29',
    lightGlow: '#FFFFFF',
    moodLabel: 'Teak & White Open Ladder Bookcase',
    kind: 'shelf',
  },
  'atelier://product/prod_shelf_floating_oak': {
    wallTop: '#F6F3ED',
    wallBottom: '#EAE4DA',
    floor: '#D9C8B2',
    floorLine: '#C0AD95',
    primary: '#C99B68',
    secondary: '#E6D6BE',
    accent: '#3E4840',
    trim: '#966C3E',
    lightGlow: '#FFFFFF',
    moodLabel: 'Fluted Natural Oak Floating Shelves',
    kind: 'shelf',
  },
  'atelier://product/prod_vanity_carrara_oak': {
    wallTop: '#F5F6F7',
    wallBottom: '#E7E9EC',
    floor: '#D8D4CE',
    floorLine: '#BEB9B2',
    primary: '#C99B68',
    secondary: '#FFFFFF',
    accent: '#C99A42',
    trim: '#946B3E',
    lightGlow: '#FFEFC4',
    moodLabel: 'Carrara Marble & Fluted Oak Vanity',
    kind: 'vanity',
  },
  'atelier://product/prod_vanity_matte_black': {
    wallTop: '#2A2C2E',
    wallBottom: '#1B1C1E',
    floor: '#383A3D',
    floorLine: '#252628',
    primary: '#161719',
    secondary: '#E6E4DF',
    accent: '#D4A553',
    trim: '#46494E',
    lightGlow: '#FFE6AD',
    moodLabel: 'Matte Black Stone Wall-Hung Vanity',
    kind: 'vanity',
  },
  'atelier://product/prod_mandir_carved_teak': {
    wallTop: '#FAF3E7',
    wallBottom: '#EFE1CA',
    floor: '#F4EFE6',
    floorLine: '#D9CBB6',
    primary: '#7A4423',
    secondary: '#FBF7EE',
    accent: '#D9A338',
    trim: '#4E2811',
    lightGlow: '#FFDB7A',
    moodLabel: 'Carved Burma Teak & Brass Pooja Mandir',
    kind: 'mandir',
  },
};

const DEFAULT_SPEC: PaletteSpec = {
  wallTop: '#F5EFE6',
  wallBottom: '#EAE0D2',
  floor: '#D5C2AA',
  floorLine: '#B9A389',
  primary: '#8A6F52',
  secondary: '#FAF6F0',
  accent: '#C99A42',
  trim: '#624A32',
  lightGlow: '#FFF4D9',
  moodLabel: 'LUXORA Curated Studio Piece',
  kind: 'living',
};

export function AtelierArtwork({
  uri,
  alt,
  className = 'w-full h-full',
}: {
  uri: string;
  alt: string;
  className?: string;
}) {
  const spec = ARTWORK_SPECS[uri] || DEFAULT_SPEC;
  const uid = uri.replace(/[^a-zA-Z0-9]/g, '_');

  return (
    <div className={`relative overflow-hidden select-none ${className}`} role="img" aria-label={alt}>
      <svg
        viewBox="0 0 800 600"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full block"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id={`wall-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={spec.wallTop} />
            <stop offset="100%" stopColor={spec.wallBottom} />
          </linearGradient>
          <linearGradient id={`floor-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={spec.floor} />
            <stop offset="100%" stopColor={spec.floorLine} />
          </linearGradient>
          <radialGradient id={`glow-${uid}`} cx="50%" cy="35%" r="55%">
            <stop offset="0%" stopColor={spec.lightGlow} stopOpacity="0.55" />
            <stop offset="100%" stopColor={spec.lightGlow} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`wood-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={spec.primary} />
            <stop offset="100%" stopColor={spec.trim} />
          </linearGradient>
        </defs>

        {/* Studio Room Wall & Floor Sweep */}
        <rect x="0" y="0" width="800" height="425" fill={`url(#wall-${uid})`} />
        <rect x="0" y="425" width="800" height="175" fill={`url(#floor-${uid})`} />
        <line x1="0" y1="425" x2="800" y2="425" stroke={spec.floorLine} strokeWidth="2.5" opacity="0.65" />

        {/* Subtle Wall Architectural Panelling */}
        <rect x="42" y="38" width="716" height="352" fill="none" stroke={spec.floorLine} strokeWidth="1" opacity="0.22" />
        <ellipse cx="400" cy="240" rx="340" ry="220" fill={`url(#glow-${uid})`} />

        {/* Floor Perspective Planks / Stone Lines */}
        <g opacity="0.16" stroke={spec.trim} strokeWidth="1.2">
          <line x1="160" y1="425" x2="40" y2="600" />
          <line x1="320" y1="425" x2="260" y2="600" />
          <line x1="480" y1="425" x2="540" y2="600" />
          <line x1="640" y1="425" x2="760" y2="600" />
        </g>

        {/* Foreground Cast Ground Shadow */}
        <ellipse cx="400" cy="468" rx="250" ry="22" fill="#000000" opacity="0.14" />

        {renderScene(spec)}
      </svg>
    </div>
  );
}

function renderScene(s: PaletteSpec) {
  switch (s.kind) {
    case 'living':
      return (
        <g>
          {/* Window & Sheer Light */}
          <rect x="520" y="55" width="210" height="310" rx="4" fill={s.lightGlow} opacity="0.55" />
          <rect x="520" y="55" width="210" height="310" rx="4" fill="none" stroke={s.trim} strokeWidth="3" opacity="0.35" />
          <line x1="625" y1="55" x2="625" y2="365" stroke={s.trim} strokeWidth="2" opacity="0.3" />
          {/* Framed Artwork on Left Wall */}
          <rect x="130" y="95" width="230" height="165" fill={s.secondary} stroke={s.accent} strokeWidth="5" />
          <circle cx="245" cy="177" r="46" fill={s.primary} opacity="0.85" />
          <path d="M180 225 Q245 140 310 225" fill="none" stroke={s.accent} strokeWidth="3" />
          {/* Area Rug */}
          <polygon points="145,455 655,455 720,545 80,545" fill={s.secondary} stroke={s.primary} strokeWidth="3" />
          <polygon points="180,470 620,470 668,530 132,530" fill="none" stroke={s.accent} strokeWidth="1.5" opacity="0.55" />
          {/* Sofa */}
          <rect x="155" y="305" width="440" height="125" rx="18" fill={s.primary} />
          <rect x="175" y="355" width="400" height="55" rx="10" fill={s.primary} stroke={s.trim} strokeWidth="1.5" />
          <rect x="155" y="330" width="42" height="95" rx="12" fill={s.primary} stroke={s.trim} strokeWidth="1.5" />
          <rect x="553" y="330" width="42" height="95" rx="12" fill={s.primary} stroke={s.trim} strokeWidth="1.5" />
          {/* Throw Cushions */}
          <rect x="200" y="318" width="48" height="44" rx="8" fill={s.secondary} transform="rotate(-6 224 340)" />
          <rect x="502" y="318" width="48" height="44" rx="8" fill={s.accent} transform="rotate(6 526 340)" />
          {/* Coffee Table */}
          <rect x="285" y="445" width="210" height="18" rx="6" fill={s.secondary} stroke={s.trim} strokeWidth="1.5" />
          <rect x="330" y="463" width="38" height="32" rx="4" fill={s.trim} />
          <rect x="415" y="463" width="38" height="32" rx="4" fill={s.trim} />
          {/* Brass Floor Lamp */}
          <path d="M645 452 L645 190 Q645 135 585 155" fill="none" stroke={s.accent} strokeWidth="4.5" />
          <polygon points="555,155 615,155 628,200 542,200" fill={s.secondary} stroke={s.accent} strokeWidth="1.5" />
          <ellipse cx="645" cy="452" rx="28" ry="7" fill={s.accent} />
        </g>
      );

    case 'bedroom':
      return (
        <g>
          {/* Wall Mouldings & Sconces */}
          <rect x="150" y="95" width="500" height="295" rx="14" fill="none" stroke={s.trim} strokeWidth="1.5" opacity="0.25" />
          {/* Tall Headboard */}
          <rect x="195" y="135" width="410" height="190" rx="20" fill={s.primary} />
          <g stroke={s.trim} strokeWidth="2" opacity="0.38">
            <line x1="255" y1="145" x2="255" y2="305" />
            <line x1="325" y1="145" x2="325" y2="305" />
            <line x1="400" y1="145" x2="400" y2="305" />
            <line x1="475" y1="145" x2="475" y2="305" />
            <line x1="545" y1="145" x2="545" y2="305" />
          </g>
          {/* Nightstands & Lamps */}
          <rect x="95" y="345" width="85" height="90" rx="4" fill={s.trim} />
          <rect x="620" y="345" width="85" height="90" rx="4" fill={s.trim} />
          <rect x="122" y="295" width="32" height="50" rx="12" fill={s.accent} />
          <polygon points="110,255 166,255 176,298 100,298" fill={s.secondary} stroke={s.accent} strokeWidth="1" />
          <rect x="646" y="295" width="32" height="50" rx="12" fill={s.accent} />
          <polygon points="634,255 690,255 700,298 624,298" fill={s.secondary} stroke={s.accent} strokeWidth="1" />
          {/* Crisp Bedding + Throw */}
          <rect x="180" y="305" width="440" height="150" rx="14" fill={s.secondary} stroke={s.floorLine} strokeWidth="1.5" />
          <rect x="218" y="272" width="155" height="52" rx="10" fill={s.secondary} stroke={s.floorLine} strokeWidth="1.2" />
          <rect x="427" y="272" width="155" height="52" rx="10" fill={s.secondary} stroke={s.floorLine} strokeWidth="1.2" />
          <rect x="260" y="286" width="65" height="44" rx="8" fill={s.primary} />
          <rect x="475" y="286" width="65" height="44" rx="8" fill={s.primary} />
          <rect x="180" y="388" width="440" height="58" rx="6" fill={s.primary} opacity="0.92" />
          {/* Rug */}
          <polygon points="130,468 670,468 725,548 75,548" fill={s.secondary} opacity="0.85" stroke={s.primary} strokeWidth="2" />
        </g>
      );

    case 'kitchen':
      return (
        <g>
          {/* Upper Cabinets */}
          <rect x="85" y="75" width="630" height="125" rx="3" fill={s.primary} stroke={s.trim} strokeWidth="2" />
          <g stroke={s.trim} strokeWidth="2" opacity="0.6">
            <line x1="210" y1="75" x2="210" y2="200" />
            <line x1="335" y1="75" x2="335" y2="200" />
            <line x1="465" y1="75" x2="465" y2="200" />
            <line x1="590" y1="75" x2="590" y2="200" />
          </g>
          {/* Backsplash */}
          <rect x="85" y="200" width="630" height="110" fill={s.secondary} stroke={s.floorLine} strokeWidth="1" />
          <line x1="85" y1="255" x2="715" y2="255" stroke={s.floorLine} strokeWidth="1" opacity="0.35" />
          {/* Back Counter */}
          <rect x="85" y="310" width="630" height="115" fill={s.primary} />
          <rect x="85" y="300" width="630" height="12" fill={s.secondary} />
          {/* Pendant Lights */}
          <line x1="280" y1="0" x2="280" y2="170" stroke={s.accent} strokeWidth="2.5" />
          <path d="M245 190 Q280 145 315 190 Z" fill={s.accent} />
          <line x1="520" y1="0" x2="520" y2="170" stroke={s.accent} strokeWidth="2.5" />
          <path d="M485 190 Q520 145 555 190 Z" fill={s.accent} />
          {/* Island */}
          <rect x="155" y="348" width="490" height="135" rx="6" fill={s.primary} stroke={s.trim} strokeWidth="2" />
          <rect x="145" y="338" width="510" height="18" rx="3" fill={s.secondary} stroke={s.floorLine} strokeWidth="1.5" />
          {/* Island Stools */}
          {[245, 400, 555].map((cx) => (
            <g key={cx}>
              <rect x={cx - 32} y="410" width="64" height="18" rx="8" fill={s.accent} />
              <line x1={cx - 22} y1="428" x2={cx - 26} y2="505" stroke={s.trim} strokeWidth="5" />
              <line x1={cx + 22} y1="428" x2={cx + 26} y2="505" stroke={s.trim} strokeWidth="5" />
              <line x1={cx - 24} y1="472" x2={cx + 24} y2="472" stroke={s.accent} strokeWidth="2.5" />
            </g>
          ))}
        </g>
      );

    case 'bathroom':
      return (
        <g>
          {/* Large Arched Halo Mirror */}
          <path d="M295 270 L295 160 A105 105 0 0 1 505 160 L505 270 Z" fill={s.lightGlow} opacity="0.65" />
          <path d="M305 265 L305 162 A95 95 0 0 1 495 162 L495 265 Z" fill="#DDE6EC" stroke={s.accent} strokeWidth="4" />
          {/* Floating Vanity */}
          <rect x="215" y="295" width="370" height="92" rx="4" fill={s.primary} stroke={s.trim} strokeWidth="2" />
          <rect x="208" y="285" width="384" height="14" rx="2" fill={s.secondary} />
          {/* Brass Faucets */}
          <path d="M320 285 L320 258 Q320 245 335 245" fill="none" stroke={s.accent} strokeWidth="4" />
          <path d="M480 285 L480 258 Q480 245 465 245" fill="none" stroke={s.accent} strokeWidth="4" />
          {/* Freestanding Oval Soaking Tub */}
          <path d="M170 400 L630 400 L602 485 Q592 505 565 505 L235 505 Q208 505 198 485 Z" fill={s.secondary} stroke={s.floorLine} strokeWidth="2" />
          <ellipse cx="400" cy="400" rx="230" ry="22" fill={s.lightGlow} stroke={s.floorLine} strokeWidth="2" />
          {/* Brass Tub Filler */}
          <path d="M135 500 L135 350 Q135 328 160 335" fill="none" stroke={s.accent} strokeWidth="5" />
        </g>
      );

    case 'dining':
      return (
        <g>
          {/* Pendant */}
          <line x1="400" y1="0" x2="400" y2="120" stroke={s.accent} strokeWidth="3" />
          <ellipse cx="400" cy="145" rx="95" ry="30" fill={s.secondary} stroke={s.accent} strokeWidth="2" />
          {/* Window */}
          <rect x="240" y="65" width="320" height="250" fill={s.lightGlow} opacity="0.55" stroke={s.trim} strokeWidth="3" />
          {/* Rug */}
          <polygon points="150,435 650,435 720,545 80,545" fill={s.secondary} stroke={s.primary} strokeWidth="2" />
          {/* Dining Chairs Back */}
          {[280, 400, 520].map((cx) => (
            <g key={cx}>
              <rect x={cx - 28} y="275" width="56" height="75" rx="10" fill={s.primary} />
            </g>
          ))}
          {/* Dining Table */}
          <ellipse cx="400" cy="365" rx="215" ry="36" fill={s.secondary} stroke={s.trim} strokeWidth="3" />
          <rect x="285" y="388" width="24" height="96" fill={s.trim} />
          <rect x="491" y="388" width="24" height="96" fill={s.trim} />
          {/* Centerpiece Bowl */}
          <path d="M368 352 L432 352 L422 368 L378 368 Z" fill={s.accent} />
        </g>
      );

    case 'balcony':
      return (
        <g>
          {/* Warm Sky Horizon & Glass Railing */}
          <rect x="0" y="0" width="800" height="310" fill={s.wallTop} />
          <circle cx="620" cy="140" r="65" fill={s.lightGlow} opacity="0.85" />
          <rect x="0" y="310" width="800" height="115" fill="#FFFFFF" opacity="0.22" />
          <line x1="0" y1="310" x2="800" y2="310" stroke={s.trim} strokeWidth="5" />
          {/* Potted Plants */}
          <ellipse cx="145" cy="390" rx="52" ry="70" fill={s.accent} />
          <polygon points="110,400 180,400 168,475 122,475" fill={s.primary} />
          <ellipse cx="660" cy="380" rx="58" ry="82" fill={s.accent} />
          <polygon points="622,400 698,400 684,475 636,475" fill={s.primary} />
          {/* Lounge Chairs & Coffee Table */}
          <rect x="220" y="340" width="130" height="115" rx="24" fill={s.secondary} stroke={s.trim} strokeWidth="3" />
          <rect x="450" y="340" width="130" height="115" rx="24" fill={s.secondary} stroke={s.trim} strokeWidth="3" />
          <ellipse cx="400" cy="435" rx="60" ry="18" fill={s.primary} stroke={s.trim} strokeWidth="2" />
          <rect x="392" y="450" width="16" height="45" fill={s.trim} />
        </g>
      );

    case 'office':
      return (
        <g>
          {/* Built-in Library Shelving */}
          <rect x="130" y="70" width="540" height="295" fill={s.trim} opacity="0.18" stroke={s.trim} strokeWidth="3" />
          <line x1="130" y1="160" x2="670" y2="160" stroke={s.trim} strokeWidth="3" />
          <line x1="130" y1="250" x2="670" y2="250" stroke={s.trim} strokeWidth="3" />
          {/* Books on Shelf */}
          {[160, 185, 210, 240, 480, 505, 535].map((bx, i) => (
            <rect key={bx} x={bx} y="110" width="18" height="50" fill={i % 2 === 0 ? s.primary : s.accent} />
          ))}
          {/* Executive Desk */}
          <rect x="180" y="345" width="440" height="22" rx="3" fill={s.primary} stroke={s.trim} strokeWidth="2" />
          <rect x="200" y="367" width="88" height="118" fill={s.trim} />
          <rect x="512" y="367" width="88" height="118" fill={s.trim} />
          {/* Leather Swivel Chair */}
          <rect x="348" y="255" width="104" height="115" rx="18" fill={s.secondary} stroke={s.accent} strokeWidth="2" />
          <rect x="394" y="370" width="12" height="90" fill={s.accent} />
          <path d="M350 470 L450 470" stroke={s.accent} strokeWidth="6" />
          {/* Brass Desk Lamp */}
          <path d="M245 345 L245 280 L280 280" fill="none" stroke={s.accent} strokeWidth="4" />
          <ellipse cx="285" cy="285" rx="26" ry="12" fill={s.accent} />
        </g>
      );

    case 'wardrobe':
      return (
        <g>
          {/* Floor-to-ceiling Wardrobe Bays */}
          <rect x="90" y="55" width="620" height="370" fill={s.primary} stroke={s.trim} strokeWidth="3" />
          {[214, 338, 462, 586].map((x) => (
            <g key={x}>
              <line x1={x} y1="55" x2={x} y2="425" stroke={s.trim} strokeWidth="2" />
              <rect x={x - 16} y="210" width="6" height="55" rx="2" fill={s.accent} />
            </g>
          ))}
          {/* Illuminated Warm Strip */}
          <rect x="94" y="59" width="612" height="8" fill={s.lightGlow} />
          {/* Center Glass Accessory Island */}
          <rect x="270" y="385" width="260" height="105" rx="4" fill={s.secondary} stroke={s.accent} strokeWidth="2.5" />
          <rect x="270" y="385" width="260" height="24" fill={s.lightGlow} opacity="0.6" />
        </g>
      );

    case 'kids':
      return (
        <g>
          {/* Pastel Wall Arch */}
          <path d="M160 425 L160 190 A240 160 0 0 1 640 190 L640 425 Z" fill={s.secondary} opacity="0.45" />
          {/* Daybed with Rounded Headboard */}
          <rect x="170" y="255" width="330" height="145" rx="22" fill={s.primary} />
          <rect x="170" y="325" width="330" height="85" rx="12" fill="#FFFFFF" stroke={s.floorLine} strokeWidth="1.5" />
          <rect x="200" y="288" width="62" height="44" rx="12" fill={s.secondary} />
          <rect x="280" y="288" width="62" height="44" rx="12" fill={s.accent} />
          {/* Study Desk */}
          <rect x="530" y="315" width="165" height="14" rx="4" fill="#D2AC80" />
          <rect x="548" y="329" width="12" height="96" fill={s.trim} />
          <rect x="668" y="329" width="12" height="96" fill={s.trim} />
          {/* Play Rug */}
          <ellipse cx="380" cy="485" rx="220" ry="42" fill={s.secondary} stroke={s.primary} strokeWidth="3" />
        </g>
      );

    case 'pooja':
      return (
        <g>
          {/* Sacred Arch Frame */}
          <path d="M210 425 L210 155 Q210 85 400 65 Q590 85 590 155 L590 425 Z" fill={s.secondary} stroke={s.accent} strokeWidth="5" />
          {/* Carved Teak Mandir Pillars & Shikhar */}
          <polygon points="275,180 400,115 525,180" fill={s.primary} stroke={s.accent} strokeWidth="2.5" />
          <rect x="265" y="180" width="270" height="225" fill={s.primary} stroke={s.accent} strokeWidth="2" />
          <rect x="305" y="205" width="190" height="155" rx="80" fill={s.lightGlow} opacity="0.85" />
          {/* Hanging Brass Bells */}
          {[335, 400, 465].map((bx) => (
            <g key={bx}>
              <line x1={bx} y1="185" x2={bx} y2="232" stroke={s.accent} strokeWidth="2.5" />
              <polygon points={`${bx - 10},248 ${bx + 10},248 ${bx + 4},230 ${bx - 4},230`} fill={s.accent} />
            </g>
          ))}
          {/* Brass Diyas & Lotus Motifs */}
          <ellipse cx="400" cy="348" rx="42" ry="12" fill={s.accent} />
          <circle cx="400" cy="322" r="10" fill="#FFB32B" />
          {/* Brass Floor Inlay */}
          <ellipse cx="400" cy="485" rx="185" ry="28" fill="none" stroke={s.accent} strokeWidth="3" />
        </g>
      );

    case 'complete_home':
      return (
        <g>
          {/* Architectural Two-Zone Residence Showcase */}
          <rect x="85" y="80" width="310" height="345" fill={s.secondary} stroke={s.trim} strokeWidth="2" />
          <rect x="405" y="80" width="310" height="345" fill={s.wallBottom} stroke={s.trim} strokeWidth="2" />
          {/* Living Zone Left */}
          <rect x="115" y="305" width="240" height="80" rx="12" fill={s.primary} />
          <rect x="175" y="405" width="110" height="14" rx="4" fill={s.accent} />
          <rect x="175" y="145" width="120" height="90" fill={s.wallTop} stroke={s.accent} strokeWidth="3" />
          {/* Dining & Staircase Right */}
          <line x1="560" y1="80" x2="560" y2="175" stroke={s.accent} strokeWidth="2.5" />
          <circle cx="560" cy="185" r="24" fill="none" stroke={s.accent} strokeWidth="3" />
          <ellipse cx="560" cy="355" rx="105" ry="20" fill={s.secondary} stroke={s.trim} strokeWidth="2" />
          <rect x="546" y="375" width="28" height="48" fill={s.trim} />
        </g>
      );

    case 'sofa':
      return (
        <g>
          <rect x="145" y="255" width="510" height="175" rx="28" fill={s.primary} />
          <rect x="145" y="315" width="58" height="120" rx="18" fill={s.secondary} stroke={s.trim} strokeWidth="1.5" />
          <rect x="597" y="315" width="58" height="120" rx="18" fill={s.secondary} stroke={s.trim} strokeWidth="1.5" />
          <rect x="203" y="335" width="196" height="72" rx="14" fill={s.secondary} stroke={s.trim} strokeWidth="1.5" />
          <rect x="401" y="335" width="196" height="72" rx="14" fill={s.secondary} stroke={s.trim} strokeWidth="1.5" />
          <rect x="220" y="275" width="66" height="58" rx="10" fill={s.wallTop} transform="rotate(-7 253 304)" />
          <rect x="514" y="275" width="66" height="58" rx="10" fill={s.accent} transform="rotate(7 547 304)" />
          <line x1="185" y1="435" x2="178" y2="472" stroke={s.accent} strokeWidth="7" />
          <line x1="615" y1="435" x2="622" y2="472" stroke={s.accent} strokeWidth="7" />
        </g>
      );

    case 'sectional':
      return (
        <g>
          {/* Curved Bouclé Sectional */}
          <path d="M120 355 Q130 245 360 245 L585 245 Q675 245 675 345 L675 435 Q675 462 630 462 L495 462 Q465 462 465 425 L465 385 L155 385 Q120 385 120 355 Z" fill={s.primary} stroke={s.trim} strokeWidth="2" />
          <path d="M150 345 Q200 285 380 285 L590 285 Q640 285 640 345 L640 435 L495 435 L495 365 L150 365 Z" fill={s.secondary} opacity="0.55" />
          <rect x="195" y="278" width="65" height="55" rx="12" fill={s.wallTop} transform="rotate(-10 227 305)" />
          <rect x="540" y="278" width="65" height="55" rx="12" fill={s.accent} transform="rotate(8 572 305)" />
        </g>
      );

    case 'bed':
      return (
        <g>
          <rect x="175" y="120" width="450" height="210" rx="22" fill={s.primary} stroke={s.trim} strokeWidth="2" />
          <g stroke={s.trim} strokeWidth="2" opacity="0.35">
            <line x1="250" y1="135" x2="250" y2="300" />
            <line x1="325" y1="135" x2="325" y2="300" />
            <line x1="400" y1="135" x2="400" y2="300" />
            <line x1="475" y1="135" x2="475" y2="300" />
            <line x1="550" y1="135" x2="550" y2="300" />
          </g>
          <rect x="155" y="305" width="490" height="150" rx="14" fill={s.secondary} stroke={s.floorLine} strokeWidth="2" />
          <rect x="200" y="268" width="175" height="56" rx="10" fill={s.secondary} stroke={s.floorLine} strokeWidth="1.2" />
          <rect x="425" y="268" width="175" height="56" rx="10" fill={s.secondary} stroke={s.floorLine} strokeWidth="1.2" />
          <rect x="155" y="392" width="490" height="58" rx="6" fill={s.primary} opacity="0.9" />
          <line x1="185" y1="455" x2="185" y2="480" stroke={s.accent} strokeWidth="8" />
          <line x1="615" y1="455" x2="615" y2="480" stroke={s.accent} strokeWidth="8" />
        </g>
      );

    case 'wardrobe_unit':
      return (
        <g>
          <rect x="195" y="90" width="410" height="365" rx="4" fill={s.primary} stroke={s.trim} strokeWidth="3" />
          <line x1="331" y1="90" x2="331" y2="455" stroke={s.trim} strokeWidth="2.5" />
          <line x1="468" y1="90" x2="468" y2="455" stroke={s.trim} strokeWidth="2.5" />
          <rect x="342" y="104" width="114" height="336" fill={s.secondary} opacity="0.7" />
          <line x1="360" y1="135" x2="420" y2="210" stroke="#FFFFFF" strokeWidth="3" opacity="0.55" />
          <rect x="316" y="235" width="6" height="65" rx="2" fill={s.accent} />
          <rect x="476" y="235" width="6" height="65" rx="2" fill={s.accent} />
        </g>
      );

    case 'dining_set':
      return (
        <g>
          <ellipse cx="400" cy="310" rx="225" ry="42" fill={s.primary} stroke={s.trim} strokeWidth="2.5" />
          <rect x="275" y="340" width="22" height="125" fill={s.trim} />
          <rect x="503" y="340" width="22" height="125" fill={s.trim} />
          {[240, 400, 560].map((cx) => (
            <g key={cx}>
              <path d={`M${cx - 32} 278 Q${cx} 222 ${cx + 32} 278`} fill="none" stroke={s.trim} strokeWidth="7" />
              <line x1={cx} y1="248" x2={cx} y2="290" stroke={s.trim} strokeWidth="4" />
            </g>
          ))}
        </g>
      );

    case 'coffee_table':
      return (
        <g>
          <ellipse cx="400" cy="340" rx="215" ry="48" fill={s.primary} stroke={s.trim} strokeWidth="2.5" />
          <ellipse cx="400" cy="350" rx="215" ry="48" fill="none" stroke={s.trim} strokeWidth="1.5" opacity="0.4" />
          <rect x="310" y="378" width="180" height="84" rx="18" fill={s.secondary} stroke={s.trim} strokeWidth="2" />
          <g stroke={s.trim} strokeWidth="2" opacity="0.35">
            <line x1="340" y1="382" x2="340" y2="458" />
            <line x1="370" y1="384" x2="370" y2="460" />
            <line x1="400" y1="386" x2="400" y2="462" />
            <line x1="430" y1="384" x2="430" y2="460" />
            <line x1="460" y1="382" x2="460" y2="458" />
          </g>
          <rect x="360" y="318" width="80" height="14" rx="2" fill={s.accent} />
        </g>
      );

    case 'accent_chair':
      return (
        <g>
          <path d="M260 220 Q400 180 540 220 L555 365 Q400 390 245 365 Z" fill={s.primary} stroke={s.trim} strokeWidth="2.5" />
          <ellipse cx="400" cy="365" rx="145" ry="30" fill={s.secondary} stroke={s.trim} strokeWidth="2" />
          <line x1="295" y1="388" x2="275" y2="468" stroke={s.accent} strokeWidth="8" />
          <line x1="505" y1="388" x2="525" y2="468" stroke={s.accent} strokeWidth="8" />
          <line x1="400" y1="395" x2="400" y2="460" stroke={s.accent} strokeWidth="6" opacity="0.65" />
        </g>
      );

    case 'side_table':
      return (
        <g>
          <ellipse cx="400" cy="245" rx="125" ry="28" fill={s.primary} stroke={s.trim} strokeWidth="2.5" />
          <rect x="340" y="268" width="120" height="190" rx="14" fill={s.secondary} stroke={s.trim} strokeWidth="2" />
          <rect x="336" y="428" width="128" height="22" rx="4" fill={s.accent} />
        </g>
      );

    case 'tv_unit':
      return (
        <g>
          <rect x="235" y="135" width="330" height="185" rx="6" fill="#181A1C" stroke={s.accent} strokeWidth="3" />
          <rect x="135" y="355" width="530" height="82" rx="4" fill={s.primary} stroke={s.trim} strokeWidth="2.5" />
          <g stroke={s.trim} strokeWidth="2" opacity="0.45">
            <line x1="265" y1="355" x2="265" y2="437" />
            <line x1="400" y1="355" x2="400" y2="437" />
            <line x1="535" y1="355" x2="535" y2="437" />
          </g>
          <rect x="335" y="388" width="130" height="8" rx="3" fill={s.accent} />
        </g>
      );

    case 'kitchen_cabinet':
      return (
        <g>
          <rect x="130" y="120" width="540" height="125" rx="4" fill={s.primary} stroke={s.trim} strokeWidth="2.5" />
          <rect x="130" y="295" width="540" height="150" rx="4" fill={s.primary} stroke={s.trim} strokeWidth="2.5" />
          <rect x="122" y="282" width="556" height="18" rx="2" fill={s.secondary} stroke={s.floorLine} strokeWidth="1.5" />
          {[265, 400, 535].map((x) => (
            <g key={x}>
              <line x1={x} y1="120" x2={x} y2="245" stroke={s.trim} strokeWidth="2" />
              <line x1={x} y1="295" x2={x} y2="445" stroke={s.trim} strokeWidth="2" />
              <rect x={x - 24} y="322" width="14" height="5" rx="2" fill={s.accent} />
            </g>
          ))}
        </g>
      );

    case 'kitchen_jars':
      return (
        <g>
          {[210, 335, 460, 585].map((cx, i) => {
            const h = i % 2 === 0 ? 185 : 145;
            const top = 425 - h;
            return (
              <g key={cx}>
                <rect x={cx - 42} y={top} width="84" height={h} rx="14" fill={s.primary} opacity="0.82" stroke={s.floorLine} strokeWidth="2" />
                <rect x={cx - 38} y={top - 16} width="76" height="20" rx="4" fill={s.accent} />
                <rect x={cx - 30} y={top + 55} width="60" height={h - 68} rx="8" fill={s.secondary} opacity="0.65" />
              </g>
            );
          })}
        </g>
      );

    case 'kitchen_masala':
      return (
        <g>
          <ellipse cx="400" cy="360" rx="165" ry="95" fill={s.primary} stroke={s.trim} strokeWidth="4" />
          <ellipse cx="400" cy="352" rx="145" ry="80" fill={s.secondary} />
          {[
            [335, 330],
            [400, 315],
            [465, 330],
            [340, 385],
            [400, 395],
            [460, 385],
            [400, 354],
          ].map(([cx, cy], idx) => (
            <circle key={idx} cx={cx} cy={cy} r="24" fill={idx % 2 === 0 ? s.accent : '#C8663B'} stroke={s.trim} strokeWidth="2" />
          ))}
        </g>
      );

    case 'pendant':
      return (
        <g>
          <line x1="400" y1="0" x2="400" y2="185" stroke={s.accent} strokeWidth="4" />
          <path d="M235 305 Q400 130 565 305 Z" fill={s.primary} stroke={s.trim} strokeWidth="2.5" />
          <ellipse cx="400" cy="305" rx="165" ry="22" fill={s.lightGlow} stroke={s.accent} strokeWidth="2" />
          <circle cx="400" cy="312" r="24" fill={s.lightGlow} />
        </g>
      );

    case 'table_lamp':
      return (
        <g>
          <path d="M325 462 Q315 355 400 325 Q485 355 475 462 Z" fill={s.primary} stroke={s.trim} strokeWidth="2.5" />
          <rect x="386" y="292" width="28" height="36" fill={s.accent} />
          <polygon points="275,165 525,165 555,295 245,295" fill={s.secondary} stroke={s.accent} strokeWidth="2" />
          <ellipse cx="400" cy="295" rx="155" ry="18" fill={s.lightGlow} opacity="0.7" />
        </g>
      );

    case 'floor_lamp':
      return (
        <g>
          <ellipse cx="265" cy="470" rx="75" ry="16" fill={s.accent} stroke={s.trim} strokeWidth="2" />
          <path d="M265 468 L265 185 Q265 95 450 115 Q535 125 535 190" fill="none" stroke={s.accent} strokeWidth="6" />
          <polygon points="465,188 605,188 625,275 445,275" fill={s.secondary} stroke={s.accent} strokeWidth="2" />
          <ellipse cx="535" cy="275" rx="90" ry="16" fill={s.lightGlow} opacity="0.7" />
        </g>
      );

    case 'rug':
      return (
        <g>
          <polygon points="150,245 650,245 730,490 70,490" fill={s.primary} stroke={s.trim} strokeWidth="3" />
          <polygon points="195,275 605,275 668,458 132,458" fill={s.secondary} stroke={s.accent} strokeWidth="2" />
          <polygon points="260,315 540,315 585,420 215,420" fill="none" stroke={s.primary} strokeWidth="2.5" strokeDasharray="10 6" />
        </g>
      );

    case 'curtain':
      return (
        <g>
          <line x1="120" y1="88" x2="680" y2="88" stroke={s.accent} strokeWidth="7" />
          <rect x="230" y="95" width="340" height="330" fill={s.lightGlow} opacity="0.65" />
          <path d="M140 92 L295 92 L310 472 L130 472 Z" fill={s.primary} stroke={s.trim} strokeWidth="1.5" />
          <path d="M505 92 L660 92 L670 472 L490 472 Z" fill={s.primary} stroke={s.trim} strokeWidth="1.5" />
          <g stroke={s.secondary} strokeWidth="2" opacity="0.55">
            <line x1="185" y1="92" x2="180" y2="472" />
            <line x1="235" y1="92" x2="238" y2="472" />
            <line x1="560" y1="92" x2="555" y2="472" />
            <line x1="612" y1="92" x2="618" y2="472" />
          </g>
        </g>
      );

    case 'blind':
      return (
        <g>
          <rect x="200" y="90" width="400" height="330" fill={s.lightGlow} stroke={s.trim} strokeWidth="3" />
          <rect x="210" y="98" width="380" height="225" fill={s.primary} />
          {[125, 155, 185, 215, 245, 275, 305].map((y) => (
            <line key={y} x1="210" y1={y} x2="590" y2={y} stroke={s.trim} strokeWidth="2" />
          ))}
        </g>
      );

    case 'wall_art':
      return (
        <g>
          {[140, 330, 520].map((x, idx) => (
            <g key={x}>
              <rect x={x} y="120" width="150" height="235" fill={s.primary} stroke={s.accent} strokeWidth="6" />
              <circle cx={x + 75} cy={225} r={idx === 1 ? 48 : 34} fill={s.secondary} opacity="0.85" />
              <path d={`M${x + 25} 305 Q${x + 75} 185 ${x + 125} 305`} fill="none" stroke={s.accent} strokeWidth="4" />
            </g>
          ))}
        </g>
      );

    case 'mirror':
      return (
        <g>
          <path d="M275 435 L275 210 A125 125 0 0 1 525 210 L525 435 Z" fill={s.lightGlow} opacity="0.7" />
          <path d="M292 425 L292 212 A108 108 0 0 1 508 212 L508 425 Z" fill={s.primary} stroke={s.accent} strokeWidth="7" />
          <line x1="335" y1="210" x2="435" y2="320" stroke="#FFFFFF" strokeWidth="5" opacity="0.6" />
        </g>
      );

    case 'vase':
      return (
        <g>
          <path d="M265 462 C255 385 280 315 315 275 L315 225 L355 225 L355 275 C390 315 415 385 405 462 Z" fill={s.primary} stroke={s.trim} strokeWidth="2" />
          <path d="M430 462 C425 400 445 350 475 320 L475 280 L515 280 L515 320 C545 350 565 400 560 462 Z" fill={s.secondary} stroke={s.trim} strokeWidth="2" />
          <path d="M335 225 Q300 135 270 115 M335 225 Q355 125 385 110" fill="none" stroke={s.accent} strokeWidth="3.5" />
        </g>
      );

    case 'planter':
      return (
        <g>
          <polygon points="325,335 475,335 452,468 348,468" fill={s.primary} stroke={s.trim} strokeWidth="3" />
          <line x1="400" y1="335" x2="400" y2="165" stroke="#6B4A32" strokeWidth="7" />
          <ellipse cx="400" cy="175" rx="110" ry="82" fill={s.secondary} />
          <ellipse cx="355" cy="145" rx="68" ry="52" fill={s.accent} opacity="0.85" />
          <ellipse cx="445" cy="155" rx="62" ry="48" fill={s.accent} opacity="0.85" />
        </g>
      );

    case 'cushion':
      return (
        <g>
          <rect x="190" y="210" width="190" height="190" rx="22" fill={s.primary} stroke={s.trim} strokeWidth="2.5" transform="rotate(-6 285 305)" />
          <rect x="330" y="235" width="185" height="185" rx="22" fill={s.secondary} stroke={s.trim} strokeWidth="2.5" transform="rotate(4 422 327)" />
          <rect x="440" y="275" width="190" height="135" rx="24" fill={s.accent} stroke={s.trim} strokeWidth="2.5" />
        </g>
      );

    case 'shelf':
      return (
        <g>
          <rect x="230" y="100" width="340" height="360" fill="none" stroke={s.primary} strokeWidth="10" />
          {[190, 280, 370].map((y) => (
            <g key={y}>
              <rect x="230" y={y} width="340" height="14" fill={s.primary} />
              <rect x="275" y={y - 48} width="24" height="48" fill={s.accent} />
              <rect x="305" y={y - 38} width="20" height="38" fill={s.secondary} stroke={s.trim} strokeWidth="1.5" />
              <circle cx="485" cy={y - 24} r="22" fill={s.accent} opacity="0.85" />
            </g>
          ))}
        </g>
      );

    case 'vanity':
      return (
        <g>
          <path d="M295 255 L295 160 A105 90 0 0 1 505 160 L505 255 Z" fill={s.lightGlow} opacity="0.7" />
          <path d="M308 250 L308 164 A92 78 0 0 1 492 164 L492 250 Z" fill="#DDE6EC" stroke={s.accent} strokeWidth="4" />
          <rect x="200" y="295" width="400" height="125" rx="6" fill={s.primary} stroke={s.trim} strokeWidth="2.5" />
          <rect x="190" y="282" width="420" height="18" rx="3" fill={s.secondary} />
          <path d="M400 282 L400 245 Q400 232 415 232" fill="none" stroke={s.accent} strokeWidth="4" />
        </g>
      );

    case 'mandir':
      return (
        <g>
          <polygon points="240,175 400,90 560,175" fill={s.primary} stroke={s.accent} strokeWidth="3" />
          <rect x="230" y="175" width="340" height="275" rx="4" fill={s.primary} stroke={s.accent} strokeWidth="3" />
          <rect x="275" y="205" width="250" height="190" rx="100" fill={s.lightGlow} opacity="0.85" />
          {[330, 400, 470].map((bx) => (
            <g key={bx}>
              <line x1={bx} y1="175" x2={bx} y2="232" stroke={s.accent} strokeWidth="2.5" />
              <polygon points={`${bx - 12},250 ${bx + 12},250 ${bx + 5},230 ${bx - 5},230`} fill={s.accent} />
            </g>
          ))}
          <ellipse cx="400" cy="382" rx="48" ry="12" fill={s.accent} />
        </g>
      );

    default:
      return null;
  }
}
