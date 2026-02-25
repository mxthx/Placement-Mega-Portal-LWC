import { LightningElement, track, wire } from 'lwc';
import getStudents from '@salesforce/apex/SkillGapViewerController.getStudents';
import getLatestResult from '@salesforce/apex/SkillGapViewerController.getLatestResult';

export default class PlacementResultViewer extends LightningElement {

    @track studentOptions = [];
    @track result;

    @wire(getStudents)
    wiredStudents({ data }) {
        if (data) {
            this.studentOptions = data.map(student => ({
                label: student.Name,
                value: student.Id
            }));
        }
    }

    handleStudentChange(event) {

        const studentId = event.detail.value;

        getLatestResult({ studentId })
        .then(data => {
            this.result = data;
        });
    }

    /* ⭐ SAFE GETTERS */

    get matchPercent() {
        return this.result?.Match_Percentage__c || 0;
    }

    get missingSkills() {
        return this.result?.Missing_Skills__c || 'No Skill Gap';
    }

    get jobRoleName() {
        return this.result?.Job_Role__r?.Name || '—';
    }

    get readinessMessage() {

        if (!this.result) return '';

        switch(this.result.Placement_Status__c) {
            case 'Ready for Placement':
                return 'Candidate is fully eligible for placement.';
            case 'Needs Training':
                return 'Candidate requires skill enhancement.';
            default:
                return 'Candidate currently not eligible.';
        }
    }

    get badgeClass() {

        if (!this.result) return '';

        switch(this.result.Placement_Status__c) {
            case 'Ready for Placement':
                return 'slds-theme_success';
            case 'Needs Training':
                return 'slds-theme_warning';
            default:
                return 'slds-theme_error';
        }
    }
}