import { LightningElement } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';

export default class PlacementSuperPortal extends LightningElement {

    handleSuccess(event) {

        const toast = new ShowToastEvent({
            title: 'Success 🎉',
            message: 'Record saved successfully.',
            variant: 'success'
        });

        this.dispatchEvent(toast);
    }
}