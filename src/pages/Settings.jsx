import './Settings.css';

const Settings = () => {
    return (
        <div className="settings-page">
            <h1>Settings</h1>

            <div className="tabs">
                <button className="tab active">Profile</button>
                <button className="tab">Notifications</button>
                <button className="tab">Application</button>
            </div>
            <div className="card settings-card">
                <h2>Personal Information</h2>
                <div className="form-row">
                    <div className="form-group">
                        <label>Name</label>
                        <input type="text" defaultValue="John Doe" />
                    </div>
                    <div className="form-group">
                        <label>Job Title</label>
                        <input type="text" defaultValue="Software Engineer" />
                    </div>
                </div>
                <div className="form-group">
                    <label>Email</label>
                    <input type="email" defaultValue="john.doe@example.com" />
                </div>

                <div className="form-actions">
                    <button className="btn btn-ghost">Cancel</button>
                    <button className="btn btn-primary">Save Changes</button>
                </div>
            </div>
        </div>
    );
};
export default Settings;