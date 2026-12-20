import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api/client.js';
import { EmptyState, ErrorMessage, Loading } from '../components/Feedback.jsx';
import { Field } from '../components/Field.jsx';
import { IncidentTable } from '../components/IncidentTable.jsx';
import { useApi } from '../hooks/useApi.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { SEVERITY_LABELS, STATUS_LABELS } from '../utils/labels.js';

function Options({ labels, all }) {
  return (
    <>
      <option value="">{all}</option>
      {Object.entries(labels).map(([value, label]) => (
        <option key={value} value={value}>
          {label}
        </option>
      ))}
    </>
  );
}

export function IncidentsPage() {
  usePageTitle('Incidents');
  // Filters live in the address, so they survive a reload and can be shared.
  const [params, setParams] = useSearchParams();
  const queryString = params.toString();
  const search = params.get('search') ?? '';
  const [searchText, setSearchText] = useState(search);
  useEffect(() => setSearchText(search), [search]);

  const load = useCallback(
    () => api.listIncidents(Object.fromEntries(new URLSearchParams(queryString))),
    [queryString],
  );
  const { data, error, loading, reload } = useApi(load);
  const { data: serviceData } = useApi(api.listServices);

  function setFilter(name, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    if (name !== 'page') next.delete('page'); // a new filter starts at page 1
    setParams(next);
  }

  const bind = (name) => ({
    value: params.get(name) ?? '',
    onChange: (event) => setFilter(name, event.target.value),
  });
  const services = serviceData?.services ?? [];

  // The export always has every match, so it does not accept page or limit.
  const exportParams = new URLSearchParams(params);
  exportParams.delete('page');
  exportParams.delete('limit');

  return (
    <>
      <div className="page-header">
        <h1>Incidents</h1>
        <div className="button-row">
          <a
            href={api.exportIncidentsUrl(Object.fromEntries(exportParams))}
            className="button"
            download
          >
            Export CSV
          </a>
          <Link to="/incidents/new" className="button button-primary">
            Report incident
          </Link>
        </div>
      </div>

      <form
        className="filters"
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          setFilter('search', searchText.trim());
        }}
      >
        <Field
          label="Search titles"
          type="search"
          maxLength={120}
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
        />
        <Field as="select" label="Status" {...bind('status')}>
          <Options labels={{ unresolved: 'All unresolved', ...STATUS_LABELS }} all="All statuses" />
        </Field>
        <Field as="select" label="Severity" {...bind('severity')}>
          <Options labels={SEVERITY_LABELS} all="All severities" />
        </Field>
        <Field as="select" label="Service" {...bind('service')}>
          <Options
            labels={Object.fromEntries(services.map((service) => [service._id, service.name]))}
            all="All services"
          />
        </Field>
        <button type="submit" className="button">
          Search
        </button>
      </form>

      <ErrorMessage error={error} onRetry={reload} />
      {!data && loading && <Loading />}
      {data && data.total === 0 && (
        <EmptyState title="No incidents found">
          {queryString ? (
            <Link to="/incidents">Clear all filters</Link>
          ) : (
            'Report one when something breaks.'
          )}
        </EmptyState>
      )}
      {data && data.total > 0 && (
        <div aria-busy={loading}>
          <p className="muted" role="status">
            {data.total} {data.total === 1 ? 'incident' : 'incidents'}
          </p>
          <IncidentTable incidents={data.incidents} caption="Incidents, newest first" />
          {data.pages > 1 && (
            <nav className="pagination" aria-label="Pages">
              <button
                type="button"
                className="button"
                disabled={data.page <= 1}
                onClick={() => setFilter('page', String(data.page - 1))}
              >
                Previous
              </button>
              <span>
                Page {data.page} of {data.pages}
              </span>
              <button
                type="button"
                className="button"
                disabled={data.page >= data.pages}
                onClick={() => setFilter('page', String(data.page + 1))}
              >
                Next
              </button>
            </nav>
          )}
        </div>
      )}
    </>
  );
}
