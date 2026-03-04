import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

async function seedMaster() {
  console.log('Creating MASTER user...');

  const email = 'lukas.ag.carvalho@gmail.com';
  const cpf = '47215527859';
  const fullName = 'Lucas';
  const temporaryPassword = 'Master@2024Temp';

  try {
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password: temporaryPassword,
      email_confirm: true,
      user_metadata: {
        full_name: fullName,
      },
    });

    if (authError) {
      console.error('Error creating auth user:', authError);
      return;
    }

    console.log('Auth user created:', authData.user.id);

    const { error: profileError } = await supabase.from('profiles').insert({
      id: authData.user.id,
      full_name: fullName,
      email,
      cpf,
      role: 'MASTER',
      is_active: true,
      must_change_password: true,
    });

    if (profileError) {
      console.error('Error creating profile:', profileError);
      return;
    }

    console.log('\n=================================');
    console.log('MASTER user created successfully!');
    console.log('=================================');
    console.log('Email:', email);
    console.log('CPF:', cpf);
    console.log('Temporary Password:', temporaryPassword);
    console.log('\nIMPORTANT: Change this password on first login!');
    console.log('=================================\n');
  } catch (error) {
    console.error('Unexpected error:', error);
  }
}

seedMaster()
  .then(() => {
    console.log('Seed completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  });
