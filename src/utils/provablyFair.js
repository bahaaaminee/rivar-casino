const crypto = require('crypto');

class ProvablyFair {
    // Generate server seed and its hash
    static generateServerSeed() {
        const seed = crypto.randomBytes(32).toString('hex');
        return {
            seed: seed,
            hash: crypto.createHash('sha256').update(seed).digest('hex')
        };
    }

    // Calculate game result from seeds - SIMPLIFIED VERSION
    static calculateResult(serverSeed, clientSeed, nonce = 0) {
        try {
            // Simple and reliable combination
            const combined = `${serverSeed}:${clientSeed}:${nonce}`;
            
            // Create SHA-256 hash
            const hash = crypto.createHash('sha256').update(combined).digest('hex');
            
            // Use first 8 characters for decision (more reliable than full hash)
            const segment = hash.substring(0, 8);
            const value = parseInt(segment, 16);
            
            // 50/50 result
            const result = value % 2 === 0 ? 'heads' : 'tails';
            
            return {
                result,
                hash,
                serverSeed,
                clientSeed,
                nonce,
                segment: segment,
                numericValue: value
            };
        } catch (error) {
            console.error('ProvablyFair calculation error:', error);
            // Fallback to random if calculation fails
            return {
                result: Math.random() > 0.5 ? 'heads' : 'tails',
                hash: 'fallback',
                serverSeed,
                clientSeed,
                nonce
            };
        }
    }

    // Verify a game result
    static verifyGame(serverSeed, clientSeed, nonce = 0) {
        return this.calculateResult(serverSeed, clientSeed, nonce);
    }

    // Generate client seed
    static generateClientSeed() {
        return crypto.randomBytes(16).toString('hex');
    }
}

module.exports = ProvablyFair;