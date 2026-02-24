import { LightningElement, track } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import getAllResults from '@salesforce/apex/SkillGapViewerController.getAllResults';

export default class PlacementMegaPortal extends LightningElement {

    @track results = [];

    columns = [
        { label: 'Student', fieldName: 'studentName' },
        { label: 'Job Role', fieldName: 'jobRoleName' },
        { label: 'Match %', fieldName: 'Match_Percentage__c', type: 'percent' },
        { label: 'Status', fieldName: 'Placement_Status__c', cellAttributes: { class: { fieldName: 'statusClass' } } },
        { label: 'Missing Skills', fieldName: 'Missing_Skills__c' }
    ];

    connectedCallback() {
        this.loadResults();
    }

    loadResults() {

        getAllResults()
        .then(data => {

            this.results = data.map(row => {

                let statusClass = '';

                if(row.Placement_Status__c === 'Ready for Placement'){
                    statusClass = 'statusReady';
                }
                else if(row.Placement_Status__c === 'Needs Training'){
                    statusClass = 'statusTraining';
                }
                else{
                    statusClass = 'statusNotEligible';
                }

                return {
                    ...row,
                    studentName: row.Student__r?.Name,
                    jobRoleName: row.Job_Role__r?.Name,
                    statusClass
                };
            });

        })
        .catch(error => {
            console.error(error);
        });
    }

    handleSuccess() {

        this.dispatchEvent(
            new ShowToastEvent({
                title: 'Success 🎉',
                message: 'Record Saved Successfully',
                variant: 'success'
            })
        );

        this.loadResults();
    }
}