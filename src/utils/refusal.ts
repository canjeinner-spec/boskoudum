import type {RefusalReason} from '@/data/source';

/**
 * Turkish copy for every way the data layer can refuse a mutation.
 *
 * The source returns a machine-readable reason and nothing else — a server
 * has no business deciding what the player reads. Mapping it to a sentence
 * happens once, here, so twelve screens cannot invent twelve phrasings for
 * "paran yetmiyor".
 */
export const refusalMessage = (reason?: RefusalReason): string => {
  switch (reason) {
    case 'insufficient-funds':
      return 'Kasanda yeterli para yok.';
    case 'insufficient-energy':
      return 'Yeterli enerjin yok. Hastaneye uğra.';
    case 'insufficient-stock':
      return 'Elinde bu kadar ürün yok.';
    case 'no-research-slot':
      return 'Boş araştırma yuvan yok.';
    case 'locked':
      return 'Burası henüz sana kapalı.';
    case 'nothing-to-collect':
      return 'Toplanacak gelir yok.';
    case 'not-ready':
      return 'Henüz tamamlanmadı.';
    case 'already-claimed':
      return 'Bu ödülü zaten aldın.';
    case 'premium-required':
      return 'Bu ödül sezon pası gerektiriyor.';
    case 'network':
      return 'Bağlantı kurulamadı. Tekrar dene.';
    default:
      return 'İşlem tamamlanamadı.';
  }
};
