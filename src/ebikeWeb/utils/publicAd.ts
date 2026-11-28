import Gconfig from 'globalconfig';

export type PublishedAd = {
    id: number;
    title: string;
    mobileNumber: string | number;
};

export async function publishPublicAd(data: Record<string, unknown> & { key: string }): Promise<PublishedAd> {
    const response = await fetch(`${Gconfig.ebikeApi}classified/create-add-public`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
    const result = await response.json();
    if (!response.ok || !result.success || !result.bike?.id) {
        throw new Error(result.error || result.message || 'Unable to publish ad. Please try again.');
    }
    return result.bike;
}

export function getPublicAdLinks(ad: PublishedAd, origin: string) {
    let phone = String(ad.mobileNumber).replace(/[^0-9]/g, '');
    if (phone.startsWith('0092')) phone = phone.slice(2);
    if (phone.startsWith('0')) phone = `92${phone.slice(1)}`;
    if (/^3\d{9}$/.test(phone)) phone = `92${phone}`;
    const slug = encodeURIComponent(ad.title.toLowerCase().replaceAll(' ', '-'));
    const adUrl = `${origin.replace(/\/$/, '')}/used-bikes/${slug}/${ad.id}`;
    const message = `Assalam o Alaikum! Aap ka ad ebike.pk par publish ho gaya hai.\n${ad.title}\n${adUrl}`;
    return {
        adUrl,
        whatsappUrl: /^923\d{9}$/.test(phone)
            ? `https://wa.me/${phone}?text=${encodeURIComponent(message)}`
            : null,
    };
}
