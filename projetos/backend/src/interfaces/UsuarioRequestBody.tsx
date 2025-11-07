import React, { useState } from 'react';

interface UsuarioRequestBody {
  username: string;
  email: string;
  password: string;
  sobre?: string;
}
