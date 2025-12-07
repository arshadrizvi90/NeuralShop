
// Training Data for E-Commerce Classification
// Categories: 0: Laptops, 1: Mobiles, 2: TVs, 3: Cameras

export const CATEGORIES = ["Laptops", "Mobiles", "TVs", "Cameras"];

// Bag of Words Vocabulary - Significantly Expanded
export const VOCAB = [
    // Laptops
    "laptop", "computer", "notebook", "macbook", "dell", "hp", "gaming", "processor", "keyboard", "ssd", "ram", 
    "intel", "amd", "ryzen", "thinkpad", "ideapad", "vostro", "aspire", "chromebook", "zenbook", "pavilion", "inspiron", 
    "surface", "probook", "elitebook", "rog", "tuf", "nitro", "predator", "alienware", "convertible", "touchscreen",
    
    // Mobiles
    "mobile", "phone", "iphone", "android", "samsung", "camera", "5g", "oneplus", "call", "battery", 
    "redmi", "galaxy", "oppo", "vivo", "realme", "nokia", "apple", "xiaomi", "poco", "pixel", "smartphone", 
    "cellular", "sim", "dual", "lte", "pro", "max", "mini", "note", "ultra",
    
    // TVs
    "tv", "television", "smart", "led", "4k", "screen", "watch", "sony", "lg", "display", "bravia", 
    "mi", "series", "inch", "resolution", "oled", "qled", "uhd", "hd", "ready", "androidtv", "webos", 
    "vu", "tcl", "hisense", "panasonic", "cinema", "monitor",
    
    // Cameras
    "dslr", "mirrorless", "canon", "nikon", "lens", "zoom", "photo", "video", "action", "gopro", 
    "shoot", "megapixels", "fujifilm", "eos", "alpha", "sony", "panasonic", "lumix", "kodak", "polaroid", 
    "camcorder", "vlogging", "tripod", "focus", "shutter", "iso", "aperture"
];

// Raw Training Data - Enhanced with specific model names
export const TRAINING_DATA = [
    // Laptops [1, 0, 0, 0]
    { text: "gaming laptop with rtx", label: [1, 0, 0, 0] },
    { text: "apple macbook air m1", label: [1, 0, 0, 0] },
    { text: "hp pavilion 15", label: [1, 0, 0, 0] },
    { text: "dell inspiron 15 laptop", label: [1, 0, 0, 0] },
    { text: "lenovo thinkpad for coding", label: [1, 0, 0, 0] },
    { text: "acer aspire 5", label: [1, 0, 0, 0] },
    { text: "asus vivobook 14", label: [1, 0, 0, 0] },
    { text: "msi bravo gaming", label: [1, 0, 0, 0] },
    { text: "lightweight notebook", label: [1, 0, 0, 0] },
    { text: "chromebook for students", label: [1, 0, 0, 0] },
    { text: "rdp thinbook", label: [1, 0, 0, 0] },
    { text: "avita essential", label: [1, 0, 0, 0] },
    
    // Mobiles [0, 1, 0, 0]
    { text: "iphone 12 mini", label: [0, 1, 0, 0] },
    { text: "samsung galaxy m12", label: [0, 1, 0, 0] },
    { text: "redmi note 10", label: [0, 1, 0, 0] },
    { text: "oneplus nord 2 5g", label: [0, 1, 0, 0] },
    { text: "oppo a31", label: [0, 1, 0, 0] },
    { text: "realme c11", label: [0, 1, 0, 0] },
    { text: "nokia g20 smartphone", label: [0, 1, 0, 0] },
    { text: "best camera phone", label: [0, 1, 0, 0] },
    { text: "android mobile under 10000", label: [0, 1, 0, 0] },
    { text: "tecno spark 7t", label: [0, 1, 0, 0] },

    // TVs [0, 0, 1, 0]
    { text: "samsung crystal 4k tv", label: [0, 0, 1, 0] },
    { text: "sony bravia smart led", label: [0, 0, 1, 0] },
    { text: "mi tv 4a pro", label: [0, 0, 1, 0] },
    { text: "lg 32 inch hd ready", label: [0, 0, 1, 0] },
    { text: "oneplus y series tv", label: [0, 0, 1, 0] },
    { text: "tcl android tv", label: [0, 0, 1, 0] },
    { text: "eairtec led tv", label: [0, 0, 1, 0] },
    { text: "big screen for netflix", label: [0, 0, 1, 0] },
    { text: "vu ultraandroid", label: [0, 0, 1, 0] },
    { text: "croma led tv", label: [0, 0, 1, 0] },

    // Cameras [0, 0, 0, 1]
    { text: "dslr for photography", label: [0, 0, 0, 1] },
    { text: "canon eos m50", label: [0, 0, 0, 1] },
    { text: "nikon d5600", label: [0, 0, 0, 1] },
    { text: "sony alpha a7", label: [0, 0, 0, 1] },
    { text: "gopro hero 9 black", label: [0, 0, 0, 1] },
    { text: "fujifilm mirrorless", label: [0, 0, 0, 1] },
    { text: "vlogging camera", label: [0, 0, 0, 1] },
    { text: "4k video camera", label: [0, 0, 0, 1] },
    { text: "action cam waterproof", label: [0, 0, 0, 1] },
    { text: "best lens for portrait", label: [0, 0, 0, 1] }
];

export const textToVector = (text: string): number[] => {
    const tokens = text.toLowerCase().split(/[\s,.-/()]+/); // Enhanced splitting for complex product names
    const vector = new Array(VOCAB.length).fill(0);
    
    tokens.forEach(token => {
        const index = VOCAB.indexOf(token);
        if (index !== -1) {
            vector[index] = 1;
        }
    });
    return vector;
};
