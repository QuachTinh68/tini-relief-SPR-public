import { useEffect, useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { changeMyPassword, uploadMyAvatar } from '../../../user-profile/api/userProfileApi'
import { getAuthSession, setAuthSession } from '../../../auth/api/authStorage'
import { fetchVolunteerProfileView, updateVolunteerProfileView } from '../api/volunteerProfileApi'
import { createProfileForm, validateProfileForm } from '../utils/volunteerProfileForm'

export function useVolunteerProfilePage() {
  const queryClient = useQueryClient()
  const [modalOpen, setModalOpen] = useState(false)
  const [showSecurity, setShowSecurity] = useState(false)
  const [form, setForm] = useState(null)
  const [errors, setErrors] = useState({})
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [passwordError, setPasswordError] = useState('')
  const [passwordSuccess, setPasswordSuccess] = useState('')

  const profileQuery = useQuery({
    queryKey: ['volunteer-profile-view'],
    queryFn: fetchVolunteerProfileView,
  })

  useEffect(() => {
    const profile = profileQuery.data
    if (!profile) return
    const session = getAuthSession()
    if (!session?.user) return

    const nextUser = {
      ...session.user,
      id: profile.id ?? session.user.id,
      fullName: profile.fullName ?? session.user.fullName,
      email: profile.email ?? session.user.email,
      phone: profile.phone ?? session.user.phone,
      role: profile.role ?? session.user.role,
      avatarUrl: profile.avatarUrl ?? session.user.avatarUrl,
    }

    const changed = JSON.stringify(nextUser) !== JSON.stringify(session.user)
    if (!changed) return

    setAuthSession({
      ...session,
      user: nextUser,
    })
  }, [profileQuery.data])

  const saveMutation = useMutation({
    mutationFn: updateVolunteerProfileView,
    onSuccess: (next) => {
      queryClient.setQueryData(['volunteer-profile-view'], next)
      const session = getAuthSession()
      if (session?.user) {
        setAuthSession({
          ...session,
          user: {
            ...session.user,
            fullName: next?.fullName ?? session.user.fullName,
            email: next?.email ?? session.user.email,
            phone: next?.phone ?? session.user.phone,
            avatarUrl: next?.avatarUrl ?? session.user.avatarUrl,
          },
        })
      }
      setForm(createProfileForm(next))
      setErrors({})
      setModalOpen(false)
    },
  })

  const avatarMutation = useMutation({
    mutationFn: uploadMyAvatar,
    onSuccess: (next) => {
      queryClient.setQueryData(['volunteer-profile-view'], (prev) =>
        prev ? { ...prev, avatarUrl: next?.avatarUrl ?? prev.avatarUrl } : prev,
      )
      const session = getAuthSession()
      if (session?.user) {
        setAuthSession({
          ...session,
          user: { ...session.user, avatarUrl: next?.avatarUrl || session.user.avatarUrl },
        })
      }
    },
  })

  const passwordMutation = useMutation({
    mutationFn: changeMyPassword,
    onSuccess: () => {
      setPasswordError('')
      setPasswordSuccess('Đổi mật khẩu thành công.')
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    },
    onError: (error) => {
      setPasswordSuccess('')
      setPasswordError(error?.message || 'Không thể đổi mật khẩu.')
    },
  })

  const initialForm = useMemo(() => createProfileForm(profileQuery.data), [profileQuery.data])
  const currentForm = form || initialForm
  const dirty = JSON.stringify(currentForm) !== JSON.stringify(initialForm)

  function openEditor() {
    setForm(initialForm)
    setErrors({})
    setModalOpen(true)
  }

  function closeEditor() {
    setModalOpen(false)
    setErrors({})
    setForm(initialForm)
  }

  function setField(name, value) {
    setForm((prev) => ({ ...(prev || initialForm), [name]: value }))
  }

  function toggleInList(name, value) {
    setForm((prev) => {
      const base = prev || initialForm
      const current = Array.isArray(base[name]) ? base[name] : []
      const next = current.includes(value) ? current.filter((item) => item !== value) : [...current, value]
      return { ...base, [name]: next }
    })
  }

  async function submit() {
    const nextErrors = validateProfileForm(currentForm)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return
    await saveMutation.mutateAsync(currentForm)
  }

  return {
    profile: profileQuery.data,
    profileQuery,
    modalOpen,
    showSecurity,
    form: currentForm,
    errors,
    dirty,
    saving: saveMutation.isPending,
    saveError: saveMutation.error?.message || '',
    avatarUploading: avatarMutation.isPending,
    avatarError: avatarMutation.error?.message || '',
    onAvatarChange: (file) => {
      if (!file) return
      avatarMutation.mutate(file)
    },
    passwordForm,
    passwordError,
    passwordSuccess,
    passwordSubmitting: passwordMutation.isPending,
    openEditor,
    closeEditor,
    openSecurity: () => setShowSecurity(true),
    setField,
    toggleInList,
    submit,
    onPasswordChange: (e) => {
      setPasswordError('')
      setPasswordSuccess('')
      setPasswordForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
    },
    onPasswordSubmit: (e) => {
      e.preventDefault()
      setPasswordError('')
      setPasswordSuccess('')
      const cur = passwordForm.currentPassword.trim()
      const next = passwordForm.newPassword.trim()
      const confirm = passwordForm.confirmPassword.trim()
      if (!cur) {
        setPasswordError('Vui lòng nhập mật khẩu hiện tại.')
        return
      }
      if (next.length < 8) {
        setPasswordError('Mật khẩu mới cần tối thiểu 8 ký tự.')
        return
      }
      if (next !== confirm) {
        setPasswordError('Mật khẩu mới và xác nhận không khớp.')
        return
      }
      passwordMutation.mutate({
        currentPassword: cur,
        newPassword: next,
      })
    },
  }
}
