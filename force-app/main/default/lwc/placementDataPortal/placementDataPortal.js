import { LightningElement } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';

export default class PlacementDataPortal extends LightningElement {

    handleSuccess(event) {

        const toast = new ShowToastEvent({
            title: 'Success',
            message: 'Record Created Successfully 🎉',
            variant: 'success'
        });

        this.dispatchEvent(toast);
    }
}