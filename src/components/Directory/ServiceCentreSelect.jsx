import React, { useEffect, useState } from 'react';
import { getBranches } from '../../api/directory';

const REGION_ORDER = ['Northern', 'Central', 'Southern', ''];

/** <select> of every NBM service centre, grouped by region. value/onChange use the branch id as a string. */
const ServiceCentreSelect = ({ value, onChange, id = 'service-centre', name = 'service_centre', required = false }) => {
    const [branches, setBranches] = useState(null);

    useEffect(() => {
        let alive = true;
        getBranches().then(b => alive && setBranches(b)).catch(() => alive && setBranches([]));
        return () => { alive = false; };
    }, []);

    const groups = REGION_ORDER
        .map(region => ({ region, items: (branches || []).filter(b => (b.region || '') === region) }))
        .filter(g => g.items.length);

    return (
        <select id={id} name={name} value={value} onChange={onChange} required={required}
            disabled={branches === null} aria-label="Service centre">
            <option value="">{branches === null ? 'Loading service centres...' : 'Choose your service centre'}</option>
            {groups.map(g => (
                <optgroup key={g.region || 'other'} label={g.region ? `${g.region} Region` : 'Other'}>
                    {g.items.map(b => <option key={b.id} value={String(b.id)}>{b.name}</option>)}
                </optgroup>
            ))}
        </select>
    );
};

export default ServiceCentreSelect;
