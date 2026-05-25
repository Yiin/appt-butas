class ModalDialog {
    constructor(options) {
        if (ModalDialog.instance) {
            return ModalDialog.instance;
        }

        this.options = options;
        this.options.displayed = false;
        this.options.bodyElement = document.querySelector('body');

        ModalDialog.instance = this;
    }

    show() {
        if (!this.options.displayed) {
            var dialogOverlay = document.createElement('div');
            dialogOverlay.className = 'dialog-overlay';
            dialogOverlay.style.height = this.options.bodyElement.scrollHeight + 'px';

            var dialogWrapper = document.createElement('div');
            dialogWrapper.className = 'dialog-wrapper';
            if (this.options.width) {
                dialogWrapper.style.width = this.options.width;
            }

            var dialogClose = document.createElement('div');
            dialogClose.className = 'dialog-close';
            dialogClose.options = this.options;

            var dialogTitle = document.createElement('div');
            dialogTitle.className = 'dialog-wrapper__title';
            dialogTitle.innerHTML = this.options.title;

            var dialogButtons = document.createElement('div');
            dialogButtons.className = 'dialog-wrapper__buttons';

            if (this.options.buttonYes) {
                var dialogButtonYes = document.createElement('div');
                dialogButtonYes.className = 'dialog-wrapper__buttons__yes';
                dialogButtonYes.innerHTML = this.options.buttonYes;

                dialogButtons.appendChild(dialogButtonYes);
                if (this.options.buttonYesCallback) {
                    dialogButtonYes.addEventListener('click', () => {
                        this.options.buttonYesCallback();
                        this.hide();
                    });
                } else {
                    dialogButtonYes.addEventListener('click', () => { this.hide(); });
                }
            }
            if (this.options.buttonNo) {
                var dialogButtonNo = document.createElement('div');
                dialogButtonNo.className = 'dialog-wrapper__buttons__no';
                dialogButtonNo.innerHTML = this.options.buttonNo;

                dialogButtons.appendChild(dialogButtonNo);
                if (this.options.buttonNoCallback) {
                    dialogButtonNo.addEventListener('click', this.options.buttonNoCallback);
                } else {
                    dialogButtonNo.addEventListener('click', this.hide.bind(this));
                }
            }

            dialogClose.addEventListener('click', this.hide.bind(this));

            this.options.bodyElement.appendChild(dialogOverlay);
            this.options.bodyElement.appendChild(dialogWrapper);
            dialogWrapper.appendChild(dialogClose);
            dialogWrapper.appendChild(dialogTitle);
            dialogWrapper.appendChild(dialogButtons);

            this.options.displayed = true;
        }
    }

    hide() {
        document.querySelector('.dialog-overlay').remove();
        document.querySelector('.dialog-wrapper').remove();
        this.options.displayed = false;
    }
}
