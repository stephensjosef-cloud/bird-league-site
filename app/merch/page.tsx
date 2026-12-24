import type { Metadata } from 'next';
import MerchShop from '@/components/MerchShop';
import SiteFrame from '@/components/SiteFrame';
import styles from './merch.module.css';

// birdleague.app/merch (MERCH-1): the G-rated way in to the Bird League shirts.
// Every shirt comes from the hand-picked list in lib/merch.ts. People pick sizes here and go straight to Shopify's
// checkout, never through a store page (lib/merch-shop.ts).

const description = 'Bird shirts from Bird League: owls, northern shovelers and ornithology. Printed to order in the US.';

export const metadata: Metadata = {
  title: 'Bird shirts | Bird League',
  description,
  alternates: { canonical: '/merch' },
  openGraph: { title: 'Bird League shirts', description, siteName: 'Bird League', type: 'website', url: '/merch' },
  twitter: { card: 'summary_large_image', title: 'Bird League shirts', description },
};

export default function MerchPage() {
  return (
    <SiteFrame page="/merch">
      <main className={`${styles.page} ${styles.main}`}>
        <div className={styles.intro}>
          <h1 className={styles.title}>Bird shirts</h1>
          <p className={styles.sub}>
            Printed in the US when you order. Allow 6 to 14 business days for it to reach you. You can send it back unworn
            within 30 days of delivery for a refund, and you pay the return postage. Checkout is on ChuckleFits, our shirt
            shop.
          </p>
        </div>

        <MerchShop />
      </main>
    </SiteFrame>
  );
}
