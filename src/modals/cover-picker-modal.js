import { FuzzySuggestModal } from "obsidian";

export class CoverPickerModal extends FuzzySuggestModal {
    constructor(app, files, onChoose) {
        super(app);
        this.files = files;
        this.onChoose = onChoose;
    }
    getItems() {
        return this.files;
    }
    getItemText(file) {
        return file.path;
    }
    onChooseItem(file) {
        this.onChoose(file);
    }
}
