import React from 'react'
import { Navigate, Outlet } from 'react-router-dom'

function ProtectedRoute() {
  // Check whether the JWT token exists in the browser
  let token = localStorage.getItem("token")

  if (token) {
    return <Outlet />
  }

  return <Navigate to='/login' />
}

export default ProtectedRoute
