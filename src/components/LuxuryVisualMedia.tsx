import { useEffect, useState } from 'react';
import {
  IMG_BALCONY_COASTAL,
  IMG_BEIGE_BEDROOM,
  IMG_BEIGE_LIVING,
  IMG_BEIGE_SOFA,
  IMG_BLUSH_BEDROOM,
  IMG_BOTANICAL_DECOR,
  IMG_BRASS_CHANDELIER,
  IMG_CERAMIC_LAMP,
  IMG_CUSHIONS_THROW,
  IMG_EMERALD_KITCHEN,
  IMG_GREY_LIVING,
  IMG_HERO_LIVING,
  IMG_IVORY_BED,
  IMG_KIDS_PASTEL_BEDROOM,
  IMG_LUXURY_BATHROOM,
  IMG_MARBLE_DINING,
  IMG_MARBLE_TABLE,
  IMG_MATTE_BLACK_KITCHEN,
  IMG_NAVY_BEDROOM,
  IMG_PERSIAN_RUG,
  IMG_POOJA_MANDIR,
  IMG_ROYAL_BEDROOM,
  IMG_SCANDINAVIAN_WOOD,
  IMG_STUDY_DESK,
  IMG_TERRACOTTA_LIVING,
  IMG_TRADITIONAL_INDIAN,
  IMG_VELVET_SOFA,
  IMG_WALNUT_WARDROBE,
  IMG_WHITE_BATHROOM,
  IMG_WHITE_KITCHEN,
  IMG_WOVEN_CANE_CHAIR,
} from '../data/catalogSeed';

interface LuxuryVisualMediaProps {
  imageUrl: string;
  alt: string;
  visualTheme?: string;
  className?: string;
  subtitle?: string;
}

const LEGACY_ATELIER_PHOTO_MAP: Record<string, string> = {
  'atelier://design/des_liv_grey_white': IMG_GREY_LIVING,
  'atelier://design/des_liv_navy': IMG_NAVY_BEDROOM,
  'atelier://design/des_liv_black_walnut': IMG_WALNUT_WARDROBE,
  'atelier://design/des_bed_soft_pink': IMG_BLUSH_BEDROOM,
  'atelier://design/des_bed_beige_min': IMG_BEIGE_BEDROOM,
  'atelier://design/des_bed_warm_wood': IMG_IVORY_BED,
  'atelier://design/des_bed_black_gold': IMG_ROYAL_BEDROOM,
  'atelier://design/des_bed_lavender': IMG_BLUSH_BEDROOM,
  'atelier://design/des_bed_japandi': IMG_BEIGE_BEDROOM,
  'atelier://design/des_kit_matte_black': IMG_MATTE_BLACK_KITCHEN,
  'atelier://design/des_kit_scand_wood': IMG_SCANDINAVIAN_WOOD,
  'atelier://design/des_kit_navy_white': IMG_WHITE_KITCHEN,
  'atelier://design/des_kit_cream_gold': IMG_WHITE_KITCHEN,
  'atelier://design/des_kit_industrial': IMG_MATTE_BLACK_KITCHEN,
  'atelier://design/des_bath_beige_spa': IMG_WHITE_BATHROOM,
  'atelier://design/des_bath_modern_black': IMG_LUXURY_BATHROOM,
  'atelier://design/des_bath_wood_stone': IMG_WHITE_BATHROOM,
  'atelier://design/des_dining_coastal': IMG_MARBLE_DINING,
  'atelier://design/des_office_rustic': IMG_STUDY_DESK,
  'atelier://design/des_wardrobe_ivory': IMG_WALNUT_WARDROBE,
  'atelier://design/des_kids_pastel': IMG_KIDS_PASTEL_BEDROOM,
  'atelier://design/des_complete_home_3bhk': IMG_HERO_LIVING,
  'atelier://product/prod_sofa_terracotta_3str': IMG_TERRACOTTA_LIVING,
  'atelier://product/prod_sofa_grey_2str': IMG_GREY_LIVING,
  'atelier://product/prod_bed_navy_royal': IMG_NAVY_BEDROOM,
  'atelier://product/prod_bed_japandi_ash': IMG_BEIGE_BEDROOM,
  'atelier://product/prod_bed_blush_boucle': IMG_BLUSH_BEDROOM,
  'atelier://product/prod_bed_black_gold': IMG_ROYAL_BEDROOM,
  'atelier://product/prod_wardrobe_ivory_mirror': IMG_BEIGE_BEDROOM,
  'atelier://product/prod_wardrobe_nordic_ash': IMG_KIDS_PASTEL_BEDROOM,
  'atelier://product/prod_dining_scandi_oak': IMG_SCANDINAVIAN_WOOD,
  'atelier://product/prod_coffee_travertine': IMG_BEIGE_LIVING,
  'atelier://product/prod_coffee_nesting_black': IMG_MARBLE_TABLE,
  'atelier://product/prod_chair_woven_cane': IMG_WOVEN_CANE_CHAIR,
  'atelier://product/prod_chair_royal_blue': IMG_NAVY_BEDROOM,
  'atelier://product/prod_chair_cream_boucle': IMG_BEIGE_SOFA,
  'atelier://product/prod_side_travertine': IMG_BEIGE_LIVING,
  'atelier://product/prod_side_walnut_c': IMG_WALNUT_WARDROBE,
  'atelier://product/prod_tv_walnut_floating': IMG_WALNUT_WARDROBE,
  'atelier://product/prod_tv_scandi_cane': IMG_SCANDINAVIAN_WOOD,
  'atelier://product/prod_cabinet_carrara_oak': IMG_WHITE_KITCHEN,
  'atelier://product/prod_cabinet_matte_black': IMG_MATTE_BLACK_KITCHEN,
  'atelier://product/prod_cabinet_sage_shaker': IMG_EMERALD_KITCHEN,
  'atelier://product/prod_kitchen_jars_glass': IMG_WHITE_KITCHEN,
  'atelier://product/prod_kitchen_acacia_masala': IMG_EMERALD_KITCHEN,
  'atelier://product/prod_pendant_nordic_white': IMG_WHITE_KITCHEN,
  'atelier://product/prod_pendant_industrial_cage': IMG_MATTE_BLACK_KITCHEN,
  'atelier://product/prod_lamp_lavender_pleated': IMG_BLUSH_BEDROOM,
  'atelier://product/prod_lamp_matte_mushroom': IMG_STUDY_DESK,
  'atelier://product/prod_floorlamp_brass_arch': IMG_HERO_LIVING,
  'atelier://product/prod_floorlamp_akari_paper': IMG_BEIGE_BEDROOM,
  'atelier://product/prod_rug_oatmeal_wool': IMG_BEIGE_LIVING,
  'atelier://product/prod_rug_terracotta_kilim': IMG_TERRACOTTA_LIVING,
  'atelier://product/prod_rug_indigo_runner': IMG_PERSIAN_RUG,
  'atelier://product/prod_curtain_sand_sheer': IMG_BEIGE_LIVING,
  'atelier://product/prod_curtain_blush_blackout': IMG_BLUSH_BEDROOM,
  'atelier://product/prod_blind_bamboo_roman': IMG_BALCONY_COASTAL,
  'atelier://product/prod_art_beige_relief': IMG_BEIGE_LIVING,
  'atelier://product/prod_art_navy_gold': IMG_NAVY_BEDROOM,
  'atelier://product/prod_mirror_backlit_arch': IMG_WHITE_BATHROOM,
  'atelier://product/prod_mirror_sunburst_brass': IMG_TRADITIONAL_INDIAN,
  'atelier://product/prod_vase_terracotta_amphora': IMG_TERRACOTTA_LIVING,
  'atelier://product/prod_vase_fluted_white': IMG_BOTANICAL_DECOR,
  'atelier://product/prod_planter_olive_cement': IMG_BALCONY_COASTAL,
  'atelier://product/prod_cushion_pink_lavender': IMG_BLUSH_BEDROOM,
  'atelier://product/prod_cushion_indigo_block': IMG_CUSHIONS_THROW,
  'atelier://product/prod_shelf_ladder_bookcase': IMG_STUDY_DESK,
  'atelier://product/prod_shelf_floating_oak': IMG_SCANDINAVIAN_WOOD,
  'atelier://product/prod_vanity_carrara_oak': IMG_WHITE_BATHROOM,
  'atelier://product/prod_vanity_matte_black': IMG_LUXURY_BATHROOM,
  'atelier://product/prod_mandir_carved_teak': IMG_POOJA_MANDIR,
};

export function resolveRealPhotoUrl(imageUrl?: string, visualTheme?: string, alt = ''): string {
  if (imageUrl && !imageUrl.startsWith('atelier://')) {
    return imageUrl;
  }

  if (imageUrl && LEGACY_ATELIER_PHOTO_MAP[imageUrl]) {
    return LEGACY_ATELIER_PHOTO_MAP[imageUrl];
  }

  const hay = `${imageUrl || ''} ${visualTheme || ''} ${alt}`.toLowerCase();
  if (hay.includes('pink') || hay.includes('blush') || hay.includes('lavender')) return IMG_BLUSH_BEDROOM;
  if (hay.includes('kids') || hay.includes('nursery')) return IMG_KIDS_PASTEL_BEDROOM;
  if (hay.includes('pooja') || hay.includes('mandir')) return IMG_POOJA_MANDIR;
  if (hay.includes('balcony') || hay.includes('planter') || hay.includes('olive')) return IMG_BALCONY_COASTAL;
  if (hay.includes('cane') || hay.includes('rattan')) return IMG_WOVEN_CANE_CHAIR;
  if (hay.includes('matte black') || hay.includes('industrial')) return IMG_MATTE_BLACK_KITCHEN;
  if (hay.includes('kitchen')) return IMG_WHITE_KITCHEN;
  if (hay.includes('bath') || hay.includes('vanity') || hay.includes('mirror')) return IMG_WHITE_BATHROOM;
  if (hay.includes('bed') || hay.includes('headboard')) return IMG_BEIGE_BEDROOM;
  if (hay.includes('wardrobe')) return IMG_WALNUT_WARDROBE;
  if (hay.includes('dining')) return IMG_MARBLE_DINING;
  if (hay.includes('office') || hay.includes('desk') || hay.includes('bookcase')) return IMG_STUDY_DESK;
  if (hay.includes('rug') || hay.includes('kilim')) return IMG_PERSIAN_RUG;
  if (hay.includes('chandelier')) return IMG_BRASS_CHANDELIER;
  if (hay.includes('lamp')) return IMG_CERAMIC_LAMP;
  if (hay.includes('cushion') || hay.includes('throw')) return IMG_CUSHIONS_THROW;
  if (hay.includes('sofa') && hay.includes('emerald')) return IMG_VELVET_SOFA;
  if (hay.includes('sofa') && hay.includes('grey')) return IMG_GREY_LIVING;
  if (hay.includes('sofa')) return IMG_BEIGE_SOFA;
  if (hay.includes('table')) return IMG_MARBLE_TABLE;
  return IMG_HERO_LIVING;
}

/**
 * Renders dedicated photorealistic interior and product photography (/src/assets/images/*.jpg),
 * automatically resolving any legacy atelier:// references to genuine studio photography.
 */
export function LuxuryVisualMedia({
  imageUrl,
  alt,
  visualTheme,
  className = 'w-full h-full object-cover',
}: LuxuryVisualMediaProps) {
  const resolvedInitial = resolveRealPhotoUrl(imageUrl, visualTheme, alt);
  const [src, setSrc] = useState(resolvedInitial);

  useEffect(() => {
    setSrc(resolveRealPhotoUrl(imageUrl, visualTheme, alt));
  }, [imageUrl, visualTheme, alt]);

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => {
        if (src !== IMG_HERO_LIVING) {
          setSrc(IMG_HERO_LIVING);
        }
      }}
      className={className}
    />
  );
}
