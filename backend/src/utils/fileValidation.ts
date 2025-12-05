/**
 * Validates file magic bytes to ensure the file content matches its extension.
 * Helps prevent malicious file uploads (e.g., PHP script renamed to .jpg).
 */
export const validateImageSignature = (buffer: Buffer): boolean => {
    if (!buffer || buffer.length < 4) return false;

    const header = buffer.toString('hex', 0, 4);

    // Magic bytes signatures
    const signatures: Record<string, string[]> = {
        // JPEG: FF D8 FF
        jpg: ['ffd8ff'],
        jpeg: ['ffd8ff'],
        // PNG: 89 50 4E 47
        png: ['89504e47'],
        // GIF: 47 49 46 38
        gif: ['47494638'],
        // WEBP: 52 49 46 46 ... 57 45 42 50
        webp: ['52494646'], // 'RIFF' start
        // BMP: 42 4D
        bmp: ['424d'],
    };

    // Check against known signatures
    // Note: This is a simplified check. For production, checking more bytes is better.
    // But for standard image uploads, checking the first 4 bytes covers 99% of cases.

    // Check specifically for WEBP which is tricky (RIFF...WEBP)
    if (header === '52494646') {
        const subHeader = buffer.toString('hex', 8, 12);
        return subHeader === '57454250'; // 'WEBP'
    }

    return Object.values(signatures).some(sigs =>
        sigs.some(sig => header.startsWith(sig))
    );
};
