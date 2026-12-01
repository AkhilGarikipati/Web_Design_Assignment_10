import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Avatar,
  Box,
  Chip,
  Container,
  IconButton,
  InputAdornment,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import PeopleOutlineIcon from '@mui/icons-material/PeopleOutlined';
import AdminPanelSettingsOutlinedIcon from '@mui/icons-material/AdminPanelSettingsOutlined';
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import SearchOffIcon from '@mui/icons-material/SearchOff';
import usePageTitle from '../../hooks/usePageTitle';
import PageHeader from '../../components/PageHeader';
import LoadingSpinner from '../../components/LoadingSpinner';
import { EmptyState, ErrorMessage } from '../../components/StatusMessage';
import { selectCurrentUser } from '../../store/slices/authSlice';
import {
  fetchUsers,
  rowsPerPageChanged,
  selectFilteredUsers,
  selectUserCounts,
  selectUsersState,
  typeFilterChanged,
  userSearchChanged,
  usersPageChanged,
} from '../../store/slices/usersSlice';
import { ROLES, ROLE_LABELS } from '../../constants/navigation';
import getInitials from '../../utils/getInitials';

const TYPE_FILTER_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: ROLES.ADMIN, label: 'Admins' },
  { value: ROLES.EMPLOYEE, label: 'Employees' },
];

function TypeChip({ type }) {
  const isAdmin = type === ROLES.ADMIN;
  return (
    <Chip
      size="small"
      icon={isAdmin ? <AdminPanelSettingsOutlinedIcon /> : <BadgeOutlinedIcon />}
      label={ROLE_LABELS[type] ?? type}
      color={isAdmin ? 'secondary' : 'primary'}
      variant={isAdmin ? 'filled' : 'outlined'}
    />
  );
}

function HeaderStat({ value, label }) {
  return (
    <Box sx={{ px: 2.5, py: 1.5, borderRadius: 3, bgcolor: 'rgba(255,255,255,0.14)', minWidth: 120 }}>
      <Typography variant="h5" component="p">
        {value}
      </Typography>
      <Typography variant="body2" sx={{ opacity: 0.9 }}>
        {label}
      </Typography>
    </Box>
  );
}

/**
 * Admin-only page: every user (GET /users) with name, email and type in a table.
 * Search, type filter and paging happen in the browser on the data in the Redux store.
 */
export default function Employees() {
  usePageTitle('Employees');
  const dispatch = useDispatch();
  const { status, error, search, typeFilter, page, rowsPerPage } = useSelector(selectUsersState);
  const users = useSelector(selectFilteredUsers);
  const counts = useSelector(selectUserCounts);
  const currentUser = useSelector(selectCurrentUser);

  useEffect(() => {
    const request = dispatch(fetchUsers());
    return () => request.abort(); // cancel if the admin leaves the page first
  }, [dispatch]);

  const visibleUsers = users.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
  const loaded = status === 'succeeded';

  return (
    <>
      <PageHeader
        eyebrow="Admin portal"
        title="Employees"
        subtitle="Every account registered on JobPortal, with its name, email and account type."
      >
        {loaded && (
          <Stack direction="row" spacing={1.5} useFlexGap sx={{ flexWrap: 'wrap' }}>
            <HeaderStat value={counts.all} label="Total users" />
            <HeaderStat value={counts.admin} label="Admins" />
            <HeaderStat value={counts.employee} label="Employees" />
          </Stack>
        )}
      </PageHeader>

      <Container maxWidth="lg" sx={{ mt: 6 }}>
        {(status === 'idle' || status === 'loading') && <LoadingSpinner message="Loading users…" />}

        {status === 'failed' && <ErrorMessage message={error} onRetry={() => dispatch(fetchUsers())} />}

        {loaded && counts.all === 0 && (
          <EmptyState icon={PeopleOutlineIcon} title="No users yet">
            Users created with POST /user/create appear here.
          </EmptyState>
        )}

        {loaded && counts.all > 0 && (
          <Paper variant="outlined" sx={{ borderRadius: '16px', overflow: 'hidden' }}>
            {/* Toolbar: search + type filter */}
            <Stack
              direction={{ xs: 'column', md: 'row' }}
              spacing={2}
              sx={{ p: 2, alignItems: { md: 'center' }, justifyContent: 'space-between', borderBottom: 1, borderColor: 'divider' }}
            >
              <TextField
                size="small"
                value={search}
                onChange={(event) => dispatch(userSearchChanged(event.target.value))}
                placeholder="Search by name or email"
                sx={{ width: { xs: '100%', md: 340 } }}
                slotProps={{
                  htmlInput: { 'aria-label': 'Search users' },
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon color="action" />
                      </InputAdornment>
                    ),
                    endAdornment: search ? (
                      <InputAdornment position="end">
                        <IconButton aria-label="Clear search" onClick={() => dispatch(userSearchChanged(''))} edge="end" size="small">
                          <ClearIcon fontSize="small" />
                        </IconButton>
                      </InputAdornment>
                    ) : null,
                  },
                }}
              />
              <ToggleButtonGroup
                size="small"
                exclusive
                color="primary"
                value={typeFilter}
                onChange={(_, value) => value && dispatch(typeFilterChanged(value))}
                aria-label="Filter by account type"
              >
                {TYPE_FILTER_OPTIONS.map(({ value, label }) => (
                  <ToggleButton key={value} value={value} sx={{ px: 2 }}>
                    {label} ({counts[value]})
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>
            </Stack>

            <TableContainer>
              <Table aria-label="Users" sx={{ minWidth: 560 }}>
                <TableHead>
                  <TableRow sx={{ '& th': { fontWeight: 700, bgcolor: 'grey.50' } }}>
                    <TableCell>Name</TableCell>
                    <TableCell>Email</TableCell>
                    <TableCell>Type</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {visibleUsers.map((user) => (
                    <TableRow key={user.id} hover>
                      <TableCell>
                        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                          <Avatar sx={{ width: 34, height: 34, fontSize: 14, bgcolor: user.type === ROLES.ADMIN ? 'secondary.main' : 'primary.main' }}>
                            {getInitials(user.fullName)}
                          </Avatar>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {user.fullName}
                            {user.email === currentUser?.email && (
                              <Typography component="span" variant="body2" color="text.secondary">
                                {' '}
                                (you)
                              </Typography>
                            )}
                          </Typography>
                        </Stack>
                      </TableCell>
                      <TableCell sx={{ overflowWrap: 'anywhere' }}>{user.email}</TableCell>
                      <TableCell>
                        <TypeChip type={user.type} />
                      </TableCell>
                    </TableRow>
                  ))}
                  {users.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={3} sx={{ py: 6, textAlign: 'center', border: 0 }}>
                        <SearchOffIcon sx={{ fontSize: 40, color: 'text.disabled' }} />
                        <Typography sx={{ mt: 1 }}>No users match the current search and filter.</Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            <TablePagination
              component="div"
              count={users.length}
              page={page}
              onPageChange={(_, nextPage) => dispatch(usersPageChanged(nextPage))}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={(event) => dispatch(rowsPerPageChanged(Number(event.target.value)))}
              rowsPerPageOptions={[5, 10, 25]}
            />
          </Paper>
        )}
      </Container>
    </>
  );
}
