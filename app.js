/**
 * Shar'i Maqadeer Calculator Logic
 * 
 * Standard Weights:
 * 1 Dirham = 3.0618 Grams of Silver
 * 1 Dinar = 4.374 Grams of Gold
 */

const WEIGHT_DIRHAM = 3.0618;
const WEIGHT_DINAR = 4.374;

// Format number as Pakistani Rupees
const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-PK', {
        maximumFractionDigits: 2,
        minimumFractionDigits: 0
    }).format(amount);
};

// Update DOM element with animation
const updateDisplay = (id, value) => {
    const el = document.getElementById(id);
    if (!el) return;

    // Check if value actually changed to prevent unnecessary re-renders
    const newText = `${formatCurrency(value)} <span>Rs</span>`;
    if (el.innerHTML !== newText && value > 0) {
        el.innerHTML = newText;
        el.classList.remove('updated');
        // Trigger reflow
        void el.offsetWidth;
        el.classList.add('updated');
    } else if (value === 0 || isNaN(value)) {
        el.innerHTML = `0 <span>Rs</span>`;
        el.classList.remove('updated');
    }
};

// Setup Silver Calculations
const setupSilverCalculator = () => {
    const silverInput = document.getElementById('silver-price');

    silverInput.addEventListener('input', (e) => {
        const pricePer10Grams = parseFloat(e.target.value) || 0;
        const pricePerGram = pricePer10Grams / 10;

        const priceOneDirham = pricePerGram * WEIGHT_DIRHAM;

        updateDisplay('res-1-dirham', priceOneDirham * 1);
        updateDisplay('res-10-dirham', priceOneDirham * 10);
        updateDisplay('res-200-dirham', priceOneDirham * 200);
        updateDisplay('res-500-dirham', priceOneDirham * 500);
        updateDisplay('res-10000-dirham', priceOneDirham * 10000);
    });
};

// Setup Gold Calculations
const setupGoldCalculator = () => {
    const goldInput = document.getElementById('gold-price');

    goldInput.addEventListener('input', (e) => {
        const pricePer10Grams = parseFloat(e.target.value) || 0;
        const pricePerGram = pricePer10Grams / 10;

        const priceOneDinar = pricePerGram * WEIGHT_DINAR;

        updateDisplay('res-1-dinar', priceOneDinar * 1);
        updateDisplay('res-20-dinar', priceOneDinar * 20);
        updateDisplay('res-1000-dinar', priceOneDinar * 1000);
    });
};

const TROY_OUNCE_GRAMS = 31.1034768;

// Fetch Live Rates
const fetchLiveRates = async () => {
    try {
        // Fetch Silver (XAG) and Gold (XAU) in PKR
        const xagRes = await fetch('https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/xag.json');
        const xauRes = await fetch('https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/xau.json');

        if (xagRes.ok && xauRes.ok) {
            const xagData = await xagRes.json();
            const xauData = await xauRes.json();

            const silverOzPkr = xagData.xag.pkr;
            const goldOzPkr = xauData.xau.pkr;

            // Convert price to 10 grams
            const silver10gPkr = Math.round((silverOzPkr / TROY_OUNCE_GRAMS) * 10);
            const gold10gPkr = Math.round((goldOzPkr / TROY_OUNCE_GRAMS) * 10);

            const silverInput = document.getElementById('silver-price');
            const goldInput = document.getElementById('gold-price');

            // Only populate if fields are empty
            if (silverInput && goldInput && !silverInput.value && !goldInput.value) {
                silverInput.value = silver10gPkr;
                goldInput.value = gold10gPkr;

                silverInput.dispatchEvent(new Event('input'));
                goldInput.dispatchEvent(new Event('input'));
            }
        }
    } catch (error) {
        console.log("Live rate fetch failed. Please enter manually.");
    }
};

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    setupSilverCalculator();
    setupGoldCalculator();
    fetchLiveRates();
});
