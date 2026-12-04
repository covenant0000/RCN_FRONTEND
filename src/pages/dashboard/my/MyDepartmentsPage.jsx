import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, ArrowRight, Clock, CheckCircle2, PlusCircle } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { loadMyDepartments } from '../../../services/memberData';
import { DEPARTMENT_ICONS } from '../../DepartmentsPage';
import PageHeader from '../../../components/dashboard/member/PageHeader';
import { MemberCardSkeleton } from '../../../components/dashboard/member/Skeletons';

/**
 * My Departments — departments the member has joined or requested.
 * Data loads through loadMyDepartments() so it can be swapped for an
 * API call later.
 */
const MyDepartmentsPage = () => {
  const { user } = useAuth();
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulated fetch boundary — replace loadMyDepartments with the API later
    setLoading(true);
    const timer = setTimeout(() => {
      setDepartments(loadMyDepartments(user?.id));
      setLoading(false);
    }, 350);
    return () => clearTimeout(timer);
  }, [user?.id]);

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Building2}
        title="My Departments"
        subtitle="Departments you have joined or requested to join. Requests are reviewed by the department leadership."
        action={
          <Link to="/departments" className="btn-primary text-xs px-5 py-2.5">
            <PlusCircle className="w-4 h-4" aria-hidden="true" /> Browse Departments
          </Link>
        }
      />

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2].map((i) => (
            <MemberCardSkeleton key={i} />
          ))}
        </div>
      ) : departments.length === 0 ? (
        <div className="bg-white dark:bg-[#141F36] rounded-2xl border border-gray-100 dark:border-white/10 shadow-sm p-10 text-center">
          <div className="w-14 h-14 rounded-2xl bg-accent/10 text-accent flex items-center justify-center mx-auto mb-4">
            <Building2 className="w-7 h-7" aria-hidden="true" />
          </div>
          <h2 className="font-display text-lg font-bold text-gray-900 dark:text-white mb-2">
            You haven&rsquo;t joined a department yet
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm mx-auto mb-5">
            Serving is a beautiful part of belonging. Find a ministry unit that matches your gifts.
          </p>
          <Link to="/join-department" className="btn-secondary text-xs px-5 py-2.5">
            Join a Department <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {departments.map((dept) => {
            const IconComp = DEPARTMENT_ICONS[dept.id] || Building2;
            const isPending = dept.status === 'Pending';
            return (
              <div
                key={dept.id}
                className="bg-white dark:bg-[#141F36] rounded-2xl border border-gray-100 dark:border-white/10 shadow-sm p-5 flex items-start gap-4"
              >
                <div className="w-12 h-12 rounded-xl bg-accent/15 text-accent flex items-center justify-center shrink-0 shadow-sm">
                  <IconComp className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="font-semibold text-gray-900 dark:text-white text-sm">
                      {dept.name}
                    </h2>
                    {isPending ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400">
                        <Clock className="w-3 h-3" aria-hidden="true" /> Pending
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="w-3 h-3" aria-hidden="true" /> Active
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5 line-clamp-2">
                    {dept.description}
                  </p>
                  {dept.requestedAt && (
                    <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-2">
                      Requested {new Date(dept.requestedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                  )}
                </div>
                <Link
                  to="/departments"
                  className="text-gray-500 dark:text-gray-400 hover:text-accent transition-colors shrink-0"
                  aria-label={`Read more about ${dept.name}`}
                >
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyDepartmentsPage;
