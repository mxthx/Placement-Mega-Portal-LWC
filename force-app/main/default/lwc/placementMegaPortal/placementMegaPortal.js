import { LightningElement, track } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';

/* ⭐ Apex Imports */

import getStudents from '@salesforce/apex/SkillGapViewerController.getStudents';
import getSkills from '@salesforce/apex/StudentSkillController.getSkills';
import getJobRoles from '@salesforce/apex/JobRoleController.getJobRoles';

import saveStudentSkills from '@salesforce/apex/StudentSkillController.saveStudentSkills';
import saveRequiredSkills from '@salesforce/apex/RequiredSkillController.saveRequiredSkills';
import getAllResults from '@salesforce/apex/SkillGapViewerController.getAllResults';

export default class PlacementMegaPortal extends LightningElement {

    /* ⭐ Dropdown Options */

    @track studentOptions = [];
    @track skillOptions = [];
    @track jobRoleOptions = [];

    selectedStudent;
    selectedJobRole;

    /* ⭐ Dynamic Rows */

    @track skillRows = [];
    @track requiredSkillRows = [];

    /* ⭐ Results */

    @track results = [];

    columns = [
        { label: 'Student', fieldName: 'studentName' },

        {
            label: 'Match %',
            fieldName: 'Match_Percentage__c',
            type: 'number',
            typeAttributes: {
                maximumFractionDigits: 2
            }
        },

        { label: 'Status', fieldName: 'Placement_Status__c' },
        { label: 'Missing Skills', fieldName: 'Missing_Skills__c' }
    ];

    /* ⭐ Lifecycle */

    connectedCallback() {

        this.loadStudents();
        this.loadSkills();
        this.loadJobRoles();
        this.loadResults();
    }

    /* ⭐ Load Data */

    loadStudents() {
        getStudents()
        .then(data => {
            this.studentOptions = data.map(row => ({
                label: row.Name,
                value: row.Id
            }));
        })
        .catch(error => console.error(error));
    }

    loadSkills() {
        getSkills()
        .then(data => {
            this.skillOptions = data.map(row => ({
                label: row.Name,
                value: row.Id
            }));
        })
        .catch(error => console.error(error));
    }

    loadJobRoles() {
        getJobRoles()
        .then(data => {
            this.jobRoleOptions = data.map(row => ({
                label: row.Name,
                value: row.Id
            }));
        })
        .catch(error => console.error(error));
    }

    loadResults() {
        getAllResults()
        .then(data => {

            this.results = data.map(row => ({
                ...row,
                studentName: row.Student__r?.Name
            }));

        })
        .catch(error => console.error(error));
    }

    /* ⭐ Handlers */

    handleStudentChange(event) {
        this.selectedStudent = event.detail.value;
    }

    handleJobRoleChange(event) {
        this.selectedJobRole = event.detail.value;
    }

    /* ⭐ Student Skill Rows */

    addSkillRow() {

        if(!this.selectedStudent){
            this.showWarning('Select Student First');
            return;
        }

        this.skillRows = [...this.skillRows, {
            id: Date.now().toString(),
            Skill__c: null,
            Profiency__c: null
        }];
    }

    deleteSkillRow(event){

        const rowId = event.target.dataset.id;

        this.skillRows = this.skillRows.filter(row => row.id !== rowId);
    }

    handleSkillChange(event) {

        const rowId = event.target.dataset.id;

        this.skillRows = this.skillRows.map(row =>
            row.id === rowId ? { ...row, Skill__c: event.detail.value } : row
        );
    }

    handleProfiencyChange(event) {

        const rowId = event.target.dataset.id;

        this.skillRows = this.skillRows.map(row =>
            row.id === rowId ? { ...row, Profiency__c: event.target.value } : row
        );
    }

    saveSkills() {

        if(!this.skillRows.length){
            this.showWarning('Add at least one skill');
            return;
        }

        const finalRecords = this.skillRows.map(row => ({
            Student__c: this.selectedStudent,
            Skill__c: row.Skill__c,
            Profiency__c: row.Profiency__c
        }));

        saveStudentSkills({ skills: finalRecords })
        .then(() => {

            this.showSuccess('Multiple Skills Saved');

            this.skillRows = [];

            this.loadResults();
        })
        .catch(error => console.error(error));
    }

    /* ⭐ Required Skill Rows */

    addRequiredSkillRow() {

        if(!this.selectedJobRole){
            this.showWarning('Select Job Role First');
            return;
        }

        this.requiredSkillRows = [...this.requiredSkillRows, {
            id: Date.now().toString(),
            Skill__c: null,
            Required_Level__c: null
        }];
    }

    deleteRequiredSkillRow(event){

        const rowId = event.target.dataset.id;

        this.requiredSkillRows = this.requiredSkillRows.filter(row => row.id !== rowId);
    }

    handleRequiredSkillChange(event) {

        const rowId = event.target.dataset.id;

        this.requiredSkillRows = this.requiredSkillRows.map(row =>
            row.id === rowId ? { ...row, Skill__c: event.detail.value } : row
        );
    }

    handleRequiredLevelChange(event) {

        const rowId = event.target.dataset.id;

        this.requiredSkillRows = this.requiredSkillRows.map(row =>
            row.id === rowId ? { ...row, Required_Level__c: event.target.value } : row
        );
    }

    saveRequiredSkillsHandler() {

        if(!this.requiredSkillRows.length){
            this.showWarning('Add at least one required skill');
            return;
        }

        const finalRecords = this.requiredSkillRows.map(row => ({
            Job_Role__c: this.selectedJobRole,
            Skill__c: row.Skill__c,
            Required_Level__c: row.Required_Level__c
        }));

        saveRequiredSkills({ skills: finalRecords })
        .then(() => {

            this.showSuccess('Required Skills Saved');

            this.requiredSkillRows = [];
        })
        .catch(error => console.error(error));
    }

    /* ⭐ Toast Helpers */

    showSuccess(message){
        this.dispatchEvent(new ShowToastEvent({
            title: 'Success 🎉',
            message,
            variant: 'success'
        }));
    }

    showWarning(message){
        this.dispatchEvent(new ShowToastEvent({
            title: 'Warning',
            message,
            variant: 'warning'
        }));
    }

    handleSuccess(){
        this.showSuccess('Record Saved');
        this.loadResults();
    }
}