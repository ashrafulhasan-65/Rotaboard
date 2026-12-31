-- Transactional integration test for Rotaboard's manager/staff workflows.
-- Run only on a test/empty project with a PostgreSQL admin connection.
-- Creates three temporary test Auth users and sample rows inside one transaction.
-- The final ROLLBACK removes every inserted user and row. No emails are sent.

BEGIN;

CREATE TEMP TABLE rb_test_results (
  test_name text PRIMARY KEY,
  result text NOT NULL
) ON COMMIT DROP;
GRANT SELECT, INSERT ON rb_test_results TO authenticated;

INSERT INTO auth.users (
  id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  is_sso_user, is_anonymous
) VALUES
  ('f0000000-0000-4000-8000-000000000001','authenticated','authenticated','rb-owner-test@example.invalid','',now(),'{}','{"full_name":"RB Test Owner"}',now(),now(),false,false),
  ('f0000000-0000-4000-8000-000000000002','authenticated','authenticated','rb-staff-a-test@example.invalid','',now(),'{}','{"full_name":"RB Test Staff A"}',now(),now(),false,false),
  ('f0000000-0000-4000-8000-000000000003','authenticated','authenticated','rb-staff-b-test@example.invalid','',now(),'{}','{"full_name":"RB Test Staff B"}',now(),now(),false,false);

SET LOCAL ROLE authenticated;

DO $test$
DECLARE
  v_owner uuid := 'f0000000-0000-4000-8000-000000000001';
  v_staff_a uuid := 'f0000000-0000-4000-8000-000000000002';
  v_staff_b uuid := 'f0000000-0000-4000-8000-000000000003';
  v_workspace uuid;
  v_second_workspace uuid;
  v_code_a text;
  v_code_b text;
  v_shift_a uuid;
  v_shift_b uuid;
  v_shift_c uuid;
  v_exchange_id uuid;
  v_cover_id uuid;
  v_attendance_id uuid;
  v_task_id uuid;
  v_inventory_item uuid;
  v_main_branch uuid;
  v_branch_b uuid;
  v_transfer_id uuid;
  v_visible integer;
  v_rows integer;
  v_status text;
BEGIN
  -- Owner creates a workspace.
  PERFORM set_config('request.jwt.claim.sub', v_owner::text, true);
  PERFORM set_config('request.jwt.claims', jsonb_build_object('sub',v_owner,'role','authenticated','email','rb-owner-test@example.invalid')::text, true);
  v_workspace := public.create_workspace('RB Integration Test','Asia/Dhaka','BDT');
  INSERT INTO pg_temp.rb_test_results VALUES ('owner_workspace_create','PASS');

  -- Manager invitation; staff cannot create invitations.
  v_code_a := public.create_workspace_invite(v_workspace,'rb-staff-a-test@example.invalid','staff','Barista');
  INSERT INTO pg_temp.rb_test_results VALUES ('manager_create_invite','PASS');

  PERFORM set_config('request.jwt.claim.sub', v_staff_a::text, true);
  PERFORM set_config('request.jwt.claims', jsonb_build_object('sub',v_staff_a,'role','authenticated','email','rb-staff-a-test@example.invalid')::text, true);
  BEGIN
    PERFORM public.create_workspace_invite(v_workspace,'rb-unallowed-test@example.invalid','staff','Barista');
    RAISE EXCEPTION 'TEST FAILED: staff created an invitation';
  EXCEPTION WHEN OTHERS THEN
    IF SQLERRM = 'Active workspace manager permission is required' THEN
      INSERT INTO pg_temp.rb_test_results VALUES ('staff_cannot_invite','PASS');
    ELSE
      RAISE;
    END IF;
  END;

  -- A verified, matching email can accept; the same code cannot be reused.
  PERFORM public.accept_workspace_invite(v_code_a);
  INSERT INTO pg_temp.rb_test_results VALUES ('staff_a_accept_matching_invite','PASS');
  BEGIN
    PERFORM public.accept_workspace_invite(v_code_a);
    RAISE EXCEPTION 'TEST FAILED: invitation code was reusable';
  EXCEPTION WHEN OTHERS THEN
    IF SQLERRM = 'Invitation is invalid, expired or already used' THEN
      INSERT INTO pg_temp.rb_test_results VALUES ('invite_single_use','PASS');
    ELSE
      RAISE;
    END IF;
  END;

  -- Second invite: wrong account must not be able to claim it.
  PERFORM set_config('request.jwt.claim.sub', v_owner::text, true);
  PERFORM set_config('request.jwt.claims', jsonb_build_object('sub',v_owner,'role','authenticated','email','rb-owner-test@example.invalid')::text, true);
  v_code_b := public.create_workspace_invite(v_workspace,'rb-staff-b-test@example.invalid','staff','Barista');
  PERFORM set_config('request.jwt.claim.sub', v_staff_a::text, true);
  PERFORM set_config('request.jwt.claims', jsonb_build_object('sub',v_staff_a,'role','authenticated','email','rb-staff-a-test@example.invalid')::text, true);
  BEGIN
    PERFORM public.accept_workspace_invite(v_code_b);
    RAISE EXCEPTION 'TEST FAILED: wrong email accepted an invitation';
  EXCEPTION WHEN OTHERS THEN
    IF SQLERRM = 'Sign in with the verified email address that received this invitation' THEN
      INSERT INTO pg_temp.rb_test_results VALUES ('invite_email_match_enforced','PASS');
    ELSE
      RAISE;
    END IF;
  END;

  PERFORM set_config('request.jwt.claim.sub', v_staff_b::text, true);
  PERFORM set_config('request.jwt.claims', jsonb_build_object('sub',v_staff_b,'role','authenticated','email','rb-staff-b-test@example.invalid')::text, true);
  PERFORM public.accept_workspace_invite(v_code_b);
  INSERT INTO pg_temp.rb_test_results VALUES ('staff_b_accept_matching_invite','PASS');

  -- Manager creates a pair of shifts plus one cover shift and publishes the week.
  PERFORM set_config('request.jwt.claim.sub', v_owner::text, true);
  PERFORM set_config('request.jwt.claims', jsonb_build_object('sub',v_owner,'role','authenticated','email','rb-owner-test@example.invalid')::text, true);
  INSERT INTO public.shifts(workspace_id,assigned_user_id,role_title,work_date,starts_at,ends_at,status)
  VALUES (v_workspace,v_staff_a,'Barista',date '2026-12-14',time '08:00',time '12:00','draft')
  RETURNING id INTO v_shift_a;
  INSERT INTO public.shifts(workspace_id,assigned_user_id,role_title,work_date,starts_at,ends_at,status)
  VALUES (v_workspace,v_staff_b,'Barista',date '2026-12-15',time '08:00',time '12:00','draft')
  RETURNING id INTO v_shift_b;
  INSERT INTO public.shifts(workspace_id,assigned_user_id,role_title,work_date,starts_at,ends_at,status)
  VALUES (v_workspace,v_staff_a,'Barista',date '2026-12-16',time '08:00',time '12:00','draft')
  RETURNING id INTO v_shift_c;
  IF NOT EXISTS (SELECT 1 FROM public.shifts WHERE id=v_shift_a AND created_by=v_owner) THEN
    RAISE EXCEPTION 'TEST FAILED: shift created_by was not derived from auth.uid()';
  END IF;
  PERFORM public.publish_week(v_workspace,date '2026-12-14');
  INSERT INTO pg_temp.rb_test_results VALUES ('manager_publish_schedule','PASS');

  -- Staff A requests exchange with staff B's published shift; only B may claim.
  PERFORM set_config('request.jwt.claim.sub', v_staff_a::text, true);
  PERFORM set_config('request.jwt.claims', jsonb_build_object('sub',v_staff_a,'role','authenticated','email','rb-staff-a-test@example.invalid')::text, true);
  INSERT INTO public.shift_requests(workspace_id,shift_id,request_type,requested_shift_id,note)
  VALUES (v_workspace,v_shift_a,'exchange',v_shift_b,'Integration test exchange')
  RETURNING id INTO v_exchange_id;
  INSERT INTO pg_temp.rb_test_results VALUES ('staff_exchange_request_insert','PASS');

  -- The authenticated client cannot spoof requester_id or shift created_by.
  BEGIN
    INSERT INTO public.shift_requests(workspace_id,shift_id,request_type,requested_shift_id,requester_id,note)
    VALUES (v_workspace,v_shift_a,'exchange',v_shift_b,v_owner,'spoofed actor');
    RAISE EXCEPTION 'TEST FAILED: client supplied requester_id';
  EXCEPTION WHEN insufficient_privilege THEN
    INSERT INTO pg_temp.rb_test_results VALUES ('client_cannot_supply_requester_id','PASS');
  END;
  BEGIN
    INSERT INTO public.shifts(workspace_id,assigned_user_id,role_title,work_date,starts_at,ends_at,status,created_by)
    VALUES (v_workspace,v_staff_a,'Barista',date '2026-12-18',time '08:00',time '12:00','draft',v_owner);
    RAISE EXCEPTION 'TEST FAILED: client supplied created_by';
  EXCEPTION WHEN insufficient_privilege THEN
    INSERT INTO pg_temp.rb_test_results VALUES ('client_cannot_supply_shift_created_by','PASS');
  END;

  -- An unrelated third person cannot claim; staff B (the target shift owner) can.
  PERFORM set_config('request.jwt.claim.sub', v_owner::text, true);
  PERFORM set_config('request.jwt.claims', jsonb_build_object('sub',v_owner,'role','authenticated','email','rb-owner-test@example.invalid')::text, true);
  BEGIN
    PERFORM public.claim_shift_request(v_exchange_id);
    RAISE EXCEPTION 'TEST FAILED: workspace owner claimed a shift owned by another employee';
  EXCEPTION WHEN OTHERS THEN
    IF SQLERRM = 'Only the employee assigned to the selected exchange shift can claim it' THEN
      INSERT INTO pg_temp.rb_test_results VALUES ('exchange_claim_restricted_to_target_owner','PASS');
    ELSE
      RAISE;
    END IF;
  END;
  PERFORM set_config('request.jwt.claim.sub', v_staff_b::text, true);
  PERFORM set_config('request.jwt.claims', jsonb_build_object('sub',v_staff_b,'role','authenticated','email','rb-staff-b-test@example.invalid')::text, true);
  PERFORM public.claim_shift_request(v_exchange_id);
  INSERT INTO pg_temp.rb_test_results VALUES ('staff_b_claim_exchange','PASS');

  -- Non-manager cannot decide; the owner can approve and both shifts swap.
  PERFORM set_config('request.jwt.claim.sub', v_staff_a::text, true);
  PERFORM set_config('request.jwt.claims', jsonb_build_object('sub',v_staff_a,'role','authenticated','email','rb-staff-a-test@example.invalid')::text, true);
  BEGIN
    PERFORM public.decide_shift_request(v_exchange_id,true,'');
    RAISE EXCEPTION 'TEST FAILED: staff approved an exchange';
  EXCEPTION WHEN OTHERS THEN
    IF SQLERRM = 'Manager permission is required' THEN
      INSERT INTO pg_temp.rb_test_results VALUES ('staff_cannot_approve_exchange','PASS');
    ELSE
      RAISE;
    END IF;
  END;
  PERFORM set_config('request.jwt.claim.sub', v_owner::text, true);
  PERFORM set_config('request.jwt.claims', jsonb_build_object('sub',v_owner,'role','authenticated','email','rb-owner-test@example.invalid')::text, true);
  PERFORM public.decide_shift_request(v_exchange_id,true,'Test exchange approved');
  IF (SELECT assigned_user_id FROM public.shifts WHERE id=v_shift_a) IS DISTINCT FROM v_staff_b
     OR (SELECT assigned_user_id FROM public.shifts WHERE id=v_shift_b) IS DISTINCT FROM v_staff_a THEN
    RAISE EXCEPTION 'TEST FAILED: exchange did not swap both shift owners';
  END IF;
  INSERT INTO pg_temp.rb_test_results VALUES ('manager_approves_atomic_exchange','PASS');

  -- Staff A asks for cover of the Wednesday shift; B claims and manager approves.
  PERFORM set_config('request.jwt.claim.sub', v_staff_a::text, true);
  PERFORM set_config('request.jwt.claims', jsonb_build_object('sub',v_staff_a,'role','authenticated','email','rb-staff-a-test@example.invalid')::text, true);
  INSERT INTO public.shift_requests(workspace_id,shift_id,request_type,note)
  VALUES (v_workspace,v_shift_c,'cover','Integration test cover')
  RETURNING id INTO v_cover_id;
  PERFORM set_config('request.jwt.claim.sub', v_staff_b::text, true);
  PERFORM set_config('request.jwt.claims', jsonb_build_object('sub',v_staff_b,'role','authenticated','email','rb-staff-b-test@example.invalid')::text, true);
  PERFORM public.claim_shift_request(v_cover_id);
  PERFORM set_config('request.jwt.claim.sub', v_owner::text, true);
  PERFORM set_config('request.jwt.claims', jsonb_build_object('sub',v_owner,'role','authenticated','email','rb-owner-test@example.invalid')::text, true);
  PERFORM public.decide_shift_request(v_cover_id,true,'Test cover approved');
  IF (SELECT assigned_user_id FROM public.shifts WHERE id=v_shift_c) IS DISTINCT FROM v_staff_b THEN
    RAISE EXCEPTION 'TEST FAILED: cover shift was not reassigned to claimant';
  END IF;
  INSERT INTO pg_temp.rb_test_results VALUES ('manager_approves_cover','PASS');

  -- Staff cannot create tasks even when they belong to the workspace.
  PERFORM set_config('request.jwt.claim.sub', v_staff_a::text, true);
  PERFORM set_config('request.jwt.claims', jsonb_build_object('sub',v_staff_a,'role','authenticated','email','rb-staff-a-test@example.invalid')::text, true);
  BEGIN
    PERFORM public.create_workspace_task(v_workspace,'Unauthorized task','Staff must not create tasks.',v_staff_a,NULL,NULL,'normal');
    RAISE EXCEPTION 'TEST FAILED: staff created a task';
  EXCEPTION WHEN OTHERS THEN
    IF SQLERRM = 'Manager permission required' THEN
      INSERT INTO pg_temp.rb_test_results VALUES ('staff_cannot_create_task','PASS');
    ELSE
      RAISE;
    END IF;
  END;

  -- Task creation, assignment visibility and status changes are workspace/assignee scoped.
  PERFORM set_config('request.jwt.claim.sub', v_owner::text, true);
  PERFORM set_config('request.jwt.claims', jsonb_build_object('sub',v_owner,'role','authenticated','email','rb-owner-test@example.invalid')::text, true);
  v_task_id := public.create_workspace_task(
    v_workspace,'Count front display','Check labels and quantities before opening.',
    v_staff_a,NULL,now()+interval '2 days','high'
  );
  IF NOT EXISTS (SELECT 1 FROM public.tasks WHERE id=v_task_id AND created_by=v_owner AND assigned_to=v_staff_a) THEN
    RAISE EXCEPTION 'TEST FAILED: manager task creation or actor attribution failed';
  END IF;
  INSERT INTO pg_temp.rb_test_results VALUES ('manager_create_and_assign_task','PASS');

  PERFORM set_config('request.jwt.claim.sub', v_staff_a::text, true);
  PERFORM set_config('request.jwt.claims', jsonb_build_object('sub',v_staff_a,'role','authenticated','email','rb-staff-a-test@example.invalid')::text, true);
  SELECT count(*) INTO v_visible FROM public.tasks WHERE id=v_task_id;
  IF v_visible <> 1 THEN RAISE EXCEPTION 'TEST FAILED: assigned staff cannot read own task'; END IF;
  PERFORM public.update_my_task_status(v_task_id,'in_progress');
  IF NOT EXISTS (SELECT 1 FROM public.tasks WHERE id=v_task_id AND status='in_progress') THEN
    RAISE EXCEPTION 'TEST FAILED: assigned staff could not update task status';
  END IF;
  INSERT INTO pg_temp.rb_test_results VALUES ('assigned_staff_updates_task_status','PASS');

  PERFORM set_config('request.jwt.claim.sub', v_staff_b::text, true);
  PERFORM set_config('request.jwt.claims', jsonb_build_object('sub',v_staff_b,'role','authenticated','email','rb-staff-b-test@example.invalid')::text, true);
  SELECT count(*) INTO v_visible FROM public.tasks WHERE id=v_task_id;
  IF v_visible <> 0 THEN RAISE EXCEPTION 'TEST FAILED: unassigned staff can read another task'; END IF;
  BEGIN
    PERFORM public.update_my_task_status(v_task_id,'done');
    RAISE EXCEPTION 'TEST FAILED: unassigned staff updated another task';
  EXCEPTION WHEN OTHERS THEN
    IF SQLERRM = 'Task not found' THEN
      INSERT INTO pg_temp.rb_test_results VALUES ('staff_cannot_update_another_task','PASS');
    ELSE
      RAISE;
    END IF;
  END;

  PERFORM set_config('request.jwt.claim.sub', v_owner::text, true);
  PERFORM set_config('request.jwt.claims', jsonb_build_object('sub',v_owner,'role','authenticated','email','rb-owner-test@example.invalid')::text, true);
  PERFORM public.update_workspace_task(
    v_task_id,'Count front and back display','Include both display areas.',
    v_staff_b,NULL,now()+interval '3 days','urgent','todo'
  );
  IF NOT EXISTS (SELECT 1 FROM public.tasks WHERE id=v_task_id AND assigned_to=v_staff_b AND priority='urgent') THEN
    RAISE EXCEPTION 'TEST FAILED: manager task reassignment failed';
  END IF;
  INSERT INTO pg_temp.rb_test_results VALUES ('manager_edits_and_reassigns_task','PASS');

  -- Clock-in/out is user-scoped and uses server timestamps.
  PERFORM set_config('request.jwt.claim.sub', v_staff_a::text, true);
  PERFORM set_config('request.jwt.claims', jsonb_build_object('sub',v_staff_a,'role','authenticated','email','rb-staff-a-test@example.invalid')::text, true);
  v_attendance_id := public.clock_in(v_workspace,NULL,NULL,'Test clock-in');
  PERFORM public.clock_out(v_attendance_id);
  IF NOT EXISTS (SELECT 1 FROM public.attendance_records WHERE id=v_attendance_id AND user_id=v_staff_a AND clock_in IS NOT NULL AND clock_out IS NOT NULL) THEN
    RAISE EXCEPTION 'TEST FAILED: attendance clock-in/out was not recorded';
  END IF;
  INSERT INTO pg_temp.rb_test_results VALUES ('staff_clock_in_out','PASS');

  -- Leave request from staff, manager approval, and generated user notification.
  INSERT INTO public.leave_requests(workspace_id,leave_type,start_date,end_date,reason)
  VALUES (v_workspace,'Personal leave',date '2026-12-17',date '2026-12-17','Test leave');
  PERFORM set_config('request.jwt.claim.sub', v_owner::text, true);
  PERFORM set_config('request.jwt.claims', jsonb_build_object('sub',v_owner,'role','authenticated','email','rb-owner-test@example.invalid')::text, true);
  PERFORM public.decide_leave_request(
    (SELECT id FROM public.leave_requests WHERE workspace_id=v_workspace AND user_id=v_staff_a ORDER BY created_at DESC LIMIT 1),
    true,'Test leave approved'
  );
  -- Read the employee notification as the employee; manager RLS cannot read it.
  PERFORM set_config('request.jwt.claim.sub', v_staff_a::text, true);
  PERFORM set_config('request.jwt.claims', jsonb_build_object('sub',v_staff_a,'role','authenticated','email','rb-staff-a-test@example.invalid')::text, true);
  IF NOT EXISTS (SELECT 1 FROM public.leave_requests WHERE workspace_id=v_workspace AND user_id=v_staff_a AND status='approved') THEN
    RAISE EXCEPTION 'TEST FAILED: leave request was not approved';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.notifications WHERE workspace_id=v_workspace AND user_id=v_staff_a AND title='Leave request approved') THEN
    RAISE EXCEPTION 'TEST FAILED: leave approval notification missing';
  END IF;
  INSERT INTO pg_temp.rb_test_results VALUES ('leave_approval_and_notification','PASS');

  -- Staff cannot publish and cannot update another user's profile.
  PERFORM set_config('request.jwt.claim.sub', v_staff_a::text, true);
  PERFORM set_config('request.jwt.claims', jsonb_build_object('sub',v_staff_a,'role','authenticated','email','rb-staff-a-test@example.invalid')::text, true);
  BEGIN
    PERFORM public.publish_week(v_workspace,date '2026-12-14');
    RAISE EXCEPTION 'TEST FAILED: staff published the schedule';
  EXCEPTION WHEN OTHERS THEN
    IF SQLERRM = 'Manager permission is required to publish the schedule' THEN
      INSERT INTO pg_temp.rb_test_results VALUES ('staff_cannot_publish','PASS');
    ELSE
      RAISE;
    END IF;
  END;
  UPDATE public.profiles SET full_name='Unauthorized update'
  WHERE id=v_staff_b;
  GET DIAGNOSTICS v_rows = ROW_COUNT;
  IF v_rows <> 0 THEN RAISE EXCEPTION 'TEST FAILED: staff updated another profile'; END IF;
  INSERT INTO pg_temp.rb_test_results VALUES ('profile_update_self_only','PASS');

  -- Cross-workspace isolation: Staff B owns a second workspace, Staff A cannot see it.
  PERFORM set_config('request.jwt.claim.sub', v_staff_b::text, true);
  PERFORM set_config('request.jwt.claims', jsonb_build_object('sub',v_staff_b,'role','authenticated','email','rb-staff-b-test@example.invalid')::text, true);
  v_second_workspace := public.create_workspace('RB Second Test','Asia/Dhaka','BDT');
  PERFORM set_config('request.jwt.claim.sub', v_staff_a::text, true);
  PERFORM set_config('request.jwt.claims', jsonb_build_object('sub',v_staff_a,'role','authenticated','email','rb-staff-a-test@example.invalid')::text, true);
  SELECT count(*) INTO v_visible FROM public.workspaces WHERE id=v_second_workspace;
  IF v_visible <> 0 THEN RAISE EXCEPTION 'TEST FAILED: cross-workspace data was visible'; END IF;
  INSERT INTO pg_temp.rb_test_results VALUES ('cross_workspace_isolation','PASS');

  -- Inventory MVP: manager controls the catalogue and stock ledger.
  PERFORM set_config('request.jwt.claim.sub', v_owner::text, true);
  PERFORM set_config('request.jwt.claims', jsonb_build_object('sub',v_owner,'role','authenticated','email','rb-owner-test@example.invalid')::text, true);
  SELECT id INTO v_main_branch FROM public.branches
    WHERE workspace_id=v_workspace AND name='RB Integration Test' AND is_active;
  IF v_main_branch IS NULL THEN RAISE EXCEPTION 'TEST FAILED: default branch missing for inventory'; END IF;
  INSERT INTO public.branches(workspace_id,name,address)
  VALUES (v_workspace,'RB Inventory Secondary','Test warehouse')
  RETURNING id INTO v_branch_b;
  INSERT INTO public.inventory_items(workspace_id,sku,name,category,unit,low_stock_threshold)
  VALUES (v_workspace,'BEANS-TEST-01','Integration test coffee beans','Ingredients','kg',5)
  RETURNING id INTO v_inventory_item;
  IF NOT EXISTS (SELECT 1 FROM public.inventory_items WHERE id=v_inventory_item AND created_by=v_owner AND sku='BEANS-TEST-01') THEN
    RAISE EXCEPTION 'TEST FAILED: inventory item creation/actor stamping failed';
  END IF;
  INSERT INTO pg_temp.rb_test_results VALUES ('manager_create_inventory_item','PASS');

  PERFORM public.record_inventory_movement(v_workspace,v_inventory_item,v_main_branch,'opening',20,'Initial QA opening stock');
  IF (SELECT coalesce(sum(quantity_delta),0) FROM public.inventory_stock_movements
      WHERE item_id=v_inventory_item AND branch_id=v_main_branch) <> 20 THEN
    RAISE EXCEPTION 'TEST FAILED: opening stock was not recorded';
  END IF;
  INSERT INTO pg_temp.rb_test_results VALUES ('manager_records_opening_stock','PASS');

  v_transfer_id := public.transfer_inventory_stock(v_workspace,v_inventory_item,v_main_branch,v_branch_b,5,'QA branch transfer');
  IF (SELECT count(*) FROM public.inventory_stock_movements WHERE transfer_group_id=v_transfer_id) <> 2
     OR (SELECT count(*) FROM public.inventory_stock_movements WHERE transfer_group_id=v_transfer_id
         AND movement_type='transfer_out' AND quantity_delta=-5 AND branch_id=v_main_branch) <> 1
     OR (SELECT count(*) FROM public.inventory_stock_movements WHERE transfer_group_id=v_transfer_id
         AND movement_type='transfer_in' AND quantity_delta=5 AND branch_id=v_branch_b) <> 1 THEN
    RAISE EXCEPTION 'TEST FAILED: transfer did not create a balanced pair of ledger entries';
  END IF;
  IF (SELECT coalesce(sum(quantity_delta),0) FROM public.inventory_stock_movements
      WHERE item_id=v_inventory_item AND branch_id=v_main_branch) <> 15
     OR (SELECT coalesce(sum(quantity_delta),0) FROM public.inventory_stock_movements
         WHERE item_id=v_inventory_item AND branch_id=v_branch_b) <> 5 THEN
    RAISE EXCEPTION 'TEST FAILED: branch stock balances after transfer are incorrect';
  END IF;
  INSERT INTO pg_temp.rb_test_results VALUES ('manager_transfers_stock_atomically','PASS');

  BEGIN
    PERFORM public.record_inventory_movement(v_workspace,v_inventory_item,v_main_branch,'adjustment',-16,'Invalid negative test adjustment');
    RAISE EXCEPTION 'TEST FAILED: negative stock was permitted';
  EXCEPTION WHEN OTHERS THEN
    IF SQLERRM = 'Adjustment would make stock negative' THEN
      INSERT INTO pg_temp.rb_test_results VALUES ('inventory_prevents_negative_stock','PASS');
    ELSE
      RAISE;
    END IF;
  END;

  IF has_table_privilege('authenticated','public.inventory_stock_movements','INSERT')
     OR has_table_privilege('authenticated','public.inventory_stock_movements','UPDATE')
     OR has_table_privilege('authenticated','public.inventory_stock_movements','DELETE') THEN
    RAISE EXCEPTION 'TEST FAILED: authenticated has direct stock ledger write privileges';
  END IF;
  INSERT INTO pg_temp.rb_test_results VALUES ('inventory_ledger_has_no_direct_client_writes','PASS');

  -- Staff can read stock for their workspace, but cannot create catalogue or stock records.
  PERFORM set_config('request.jwt.claim.sub', v_staff_a::text, true);
  PERFORM set_config('request.jwt.claims', jsonb_build_object('sub',v_staff_a,'role','authenticated','email','rb-staff-a-test@example.invalid')::text, true);
  SELECT count(*) INTO v_visible FROM public.inventory_items WHERE id=v_inventory_item;
  IF v_visible <> 1 THEN RAISE EXCEPTION 'TEST FAILED: staff cannot read inventory catalogue'; END IF;
  SELECT count(*) INTO v_visible FROM public.inventory_stock_movements WHERE item_id=v_inventory_item;
  IF v_visible <> 3 THEN RAISE EXCEPTION 'TEST FAILED: staff cannot read stock ledger'; END IF;
  SELECT count(*) INTO v_visible FROM public.inventory_stock_balances WHERE item_id=v_inventory_item;
  IF v_visible <> 2 THEN RAISE EXCEPTION 'TEST FAILED: staff cannot read RLS-scoped lifetime stock balances'; END IF;
  INSERT INTO pg_temp.rb_test_results VALUES ('staff_reads_workspace_inventory','PASS');
  INSERT INTO pg_temp.rb_test_results VALUES ('staff_reads_rls_scoped_balance_view','PASS');

  BEGIN
    PERFORM public.record_inventory_movement(v_workspace,v_inventory_item,v_main_branch,'receive',3,'Staff unauthorized delivery');
    RAISE EXCEPTION 'TEST FAILED: staff recorded stock';
  EXCEPTION WHEN OTHERS THEN
    IF SQLERRM = 'Manager permission required' THEN
      INSERT INTO pg_temp.rb_test_results VALUES ('staff_cannot_record_inventory_stock','PASS');
    ELSE
      RAISE;
    END IF;
  END;

  BEGIN
    INSERT INTO public.inventory_items(workspace_id,sku,name,category,unit,low_stock_threshold)
    VALUES (v_workspace,'STAFF-UNAUTH','Unauthorized item','Test','unit',0);
    RAISE EXCEPTION 'TEST FAILED: staff created inventory item';
  EXCEPTION WHEN OTHERS THEN
    IF SQLERRM = 'TEST FAILED: staff created inventory item' THEN RAISE; END IF;
    INSERT INTO pg_temp.rb_test_results VALUES ('staff_cannot_create_inventory_item','PASS');
  END;
END;
$test$;

RESET ROLE;
SELECT jsonb_build_object(
  'assertions_total', (SELECT count(*) FROM pg_temp.rb_test_results),
  'assertions_passed', (SELECT count(*) FROM pg_temp.rb_test_results WHERE result = 'PASS'),
  'checks', (SELECT jsonb_agg(jsonb_build_object('test', test_name, 'result', result) ORDER BY test_name) FROM pg_temp.rb_test_results),
  'synthetic_auth_users_before_rollback', (
    SELECT count(*) FROM auth.users
    WHERE email IN ('rb-owner-test@example.invalid','rb-staff-a-test@example.invalid','rb-staff-b-test@example.invalid')
  ),
  'rollback_after_report', true
) AS transactional_test_report;
ROLLBACK;

-- The report is emitted before ROLLBACK so the test evidence remains visible.
-- The final ROLLBACK removes the synthetic users and all related test records.
