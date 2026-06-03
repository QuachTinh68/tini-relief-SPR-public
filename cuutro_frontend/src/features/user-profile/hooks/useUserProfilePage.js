import { useEffect, useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { fetchMyProfile, updateMyProfile, uploadMyAvatar, changeMyPassword } from '../api/userProfileApi'
import { getAuthSession, setAuthSession } from '../../auth/api/authStorage'

function toForm(profile) {
  return {
    fullName: profile?.fullName || '',
    email: profile?.email || '',
    phone: profile?.phone || '',
    dob: profile?.dob || '',
    address: profile?.address || '',
  }
}

function validate(form) {
  const next = {}
  if (!form.fullName.trim()) next.fullName = 'Họ tên là bắt buộc.'
  if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Email không hợp lệ.'
  if (form.phone && !/^[0-9+\s.-]{8,15}$/.test(form.phone)) next.phone = 'Số điện thoại không hợp lệ.'
  return next
}

export function useUserProfilePage() {
  const queryClient = useQueryClient()
  const [showEditor, setShowEditor] = useState(false)
  const [showSecurity, setShowSecurity] = useState(false)
  const [errors, setErrors] = useState({})
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [passwordError, setPasswordError] = useState('')
  const [passwordSuccess, setPasswordSuccess] = useState('')
  const profileQuery = useQuery({ queryKey: ['my-profile'], queryFn: fetchMyProfile })
  const profile = profileQuery.data
  const [form, setForm] = useState(toForm(profile))

  useEffect(() => {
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
  }, [profile])

  const mutation = useMutation({
    mutationFn: updateMyProfile,
    onSuccess: (next) => {
      queryClient.setQueryData(['my-profile'], next)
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
      setShowEditor(false)
    },
  })

  const avatarMutation = useMutation({
    mutationFn: uploadMyAvatar,
    onSuccess: (next) => {
      queryClient.setQueryData(['my-profile'], next)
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

  const displayForm = useMemo(() => (showEditor ? form : toForm(profile)), [showEditor, form, profile])

  const openEditor = () => {
    setForm(toForm(profile))
    setErrors({})
    setShowEditor(true)
  }

  const submit = (event) => {
    event.preventDefault()
    const nextErrors = validate(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return
    mutation.mutate(form)
  }

  return {
    profile,
    form: displayForm,
    errors,
    showEditor,
    showSecurity,
    profileQuery,
    saving: mutation.isPending,
    saveError: mutation.error?.message || '',
    avatarUploading: avatarMutation.isPending,
    avatarError: avatarMutation.error?.message || '',
    passwordForm,
    passwordError,
    passwordSuccess,
    passwordSubmitting: passwordMutation.isPending,
    openEditor,
    closeEditor: () => setShowEditor(false),
    openSecurity: () => setShowSecurity(true),
    onChange: (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value })),
    onSubmit: submit,
    onAvatarChange: (file) => {
      if (!file) return
      avatarMutation.mutate(file)
    },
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
