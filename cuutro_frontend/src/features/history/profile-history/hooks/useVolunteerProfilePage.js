import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { fetchVolunteerProfileView, updateVolunteerProfileView } from '../api/volunteerProfileApi'
import { createProfileForm, validateProfileForm } from '../utils/volunteerProfileForm'

export function useVolunteerProfilePage() {
  const queryClient = useQueryClient()
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState(null)
  const [errors, setErrors] = useState({})

  const profileQuery = useQuery({
    queryKey: ['volunteer-profile-view'],
    queryFn: fetchVolunteerProfileView,
  })

  const saveMutation = useMutation({
    mutationFn: updateVolunteerProfileView,
    onSuccess: (next) => {
      queryClient.setQueryData(['volunteer-profile-view'], next)
      setForm(createProfileForm(next))
      setErrors({})
      setModalOpen(false)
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
    form: currentForm,
    errors,
    dirty,
    saving: saveMutation.isPending,
    saveError: saveMutation.error?.message || '',
    openEditor,
    closeEditor,
    setField,
    toggleInList,
    submit,
  }
}
