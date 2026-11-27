function pick(camera) {
    return new Promise(resolve => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        if (camera)
            input.setAttribute('capture', 'environment');
        input.style.display = 'none';
        document.body.append(input);
        const finish = r => { input.remove(); resolve(r); };
        input.oncancel = () => finish({ didCancel: true });
        input.onchange = () => {
            const file = input.files[0];
            if (!file)
                return finish({ didCancel: true });
            const reader = new FileReader();
            reader.onerror = () => finish({ errorCode: 'read', errorMessage: 'Could not read image' });
            reader.onload = () => { const img = new Image(); img.onerror = () => finish({ errorCode: 'image', errorMessage: 'Choose a supported image format' }); img.onload = () => { const scale = Math.min(1, 640 / Math.max(img.width, img.height)); const canvas = document.createElement('canvas'); canvas.width = Math.max(1, Math.round(img.width * scale)); canvas.height = Math.max(1, Math.round(img.height * scale)); canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height); finish({ assets: [{ uri: canvas.toDataURL('image/jpeg', 0.65) }] }); }; img.src = reader.result; };
            reader.readAsDataURL(file);
        };
        input.click();
    });
}
export const launchCamera = () => pick(true);
export const launchImageLibrary = () => pick(false);
